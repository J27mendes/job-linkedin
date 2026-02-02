import puppeteer from "puppeteer";
import fs from "fs/promises";
import path from "path";

// Caminhos dos arquivos
const FILE_PATH = path.resolve("vagas.json");
const OUTPUT_FILE = "novas_vagas.txt";

// Palavras-chave e localizações filtradas
const allowedTitles = [
  "desenvolvedor",
  "programador",
  "developer",
  "software engineer",
  "front end",
  "frontend",
  "back end",
  "backend",
  "full stack",
  "fullstack",
  "analista",
];

const allowedLocations = [
  "remoto",
  "home office",
  "recife",
  "joão pessoa",
  "joao pessoa",
  "maceió",
  "maceio",
  "brasil",
  "brazil",
];

const searchQueries = [
  "desenvolvedor",
  "programador",
  "front end",
  "frontend",
  "front-end",
  "back-end",
  "backend",
  "back end",
  "full stack",
  "fullstack",
  "analista de sistemas",
  "developer",
];

// Carrega as vagas já vistas
async function loadObservedJobs() {
  try {
    const data = await fs.readFile(FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch {
    return { viewed: [] }; // Agora cada item é { id, company }
  }
}

// Salva as vagas já vistas
async function saveObservedJobs(observedJobs) {
  await fs.writeFile(FILE_PATH, JSON.stringify(observedJobs, null, 2));
}

// Salva novas vagas em arquivo texto
async function saveNewJobsText(jobs) {
  if (jobs.length === 0) {
    console.log(`✅ Nenhuma nova vaga encontrada hoje. ${new Date()}`);
    return;
  }

  const content = jobs
    .map(
      (job) =>
        `🔹 ${job.title}\n🏢 Empresa: ${job.company}\n📍 Localização: ${job.location}\n🔗 Link: ${job.link}`
    )
    .join("\n------------------\n");

  await fs.writeFile(OUTPUT_FILE, content);
  console.log(`✅ ${jobs.length} novas vagas salvas em ${OUTPUT_FILE}`);
}

// Scrape de vagas no LinkedIn
async function scrapeLinkedInJobs(query, observedItems) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
  const url = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(
    query
  )}&location=Brazil&workplaceType=1`;
  await page.goto(url, { waitUntil: "networkidle2" });

  const jobs = await page.evaluate(() => {
    return Array.from(document.querySelectorAll(".base-card")).map((job) => ({
      id: job.getAttribute("data-entity-urn"),
      title: job.querySelector(".base-search-card__title")?.innerText.trim(),
      company: job
        .querySelector(".base-search-card__subtitle")
        ?.innerText.trim(),
      location: job
        .querySelector(".job-search-card__location")
        ?.innerText.trim(),
      link: job.querySelector(".base-card__full-link")?.href,
    }));
  });

  await browser.close();

  return jobs.filter((job) => {
    const title = job.title?.toLowerCase() || "";
    const location = job.location?.toLowerCase() || "";

    const isNew = job.id && !observedItems.some((item) => item.id === job.id);
    const matchesTitle = allowedTitles.some((keyword) =>
      title.includes(keyword)
    );
    const matchesLocation = allowedLocations.some((loc) =>
      location.includes(loc)
    );

    return isNew && matchesTitle && matchesLocation;
  });
}

// Executa múltiplas buscas
async function runMultipleSearches() {
  const observedJobs = await loadObservedJobs();
  let allNewJobs = [];

  for (const query of searchQueries) {
    console.log(`🔎 Buscando vagas para: "${query}"`);
    const newJobs = await scrapeLinkedInJobs(query, observedJobs.viewed);
    console.log(`🔍 ${newJobs.length} novas vagas encontradas para "${query}"`);
    allNewJobs.push(...newJobs);
  }

  // Eliminar duplicatas
  const uniqueJobsMap = new Map();
  for (const job of allNewJobs) {
    if (job.id && !uniqueJobsMap.has(job.id)) {
      uniqueJobsMap.set(job.id, job);
    }
  }

  const uniqueJobs = Array.from(uniqueJobsMap.values());
  await saveNewJobsText(uniqueJobs);

  // Adiciona ao JSON com ID e empresa
  observedJobs.viewed = [
    ...observedJobs.viewed,
    ...uniqueJobs.map((job) => ({ id: job.id, company: job.company })),
  ];

  // Remove duplicatas pelo ID
  observedJobs.viewed = Array.from(
    new Map(observedJobs.viewed.map((item) => [item.id, item])).values()
  );

  await saveObservedJobs(observedJobs);
  console.log(`🎯 Total final de novas vagas: ${uniqueJobs.length}`);
}

// Executa o script
runMultipleSearches();
