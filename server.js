// Načtení Express frameworku (základ pro web server)
const express = require("express");

// Middleware pro zpracování dat z formulářů (POST requesty)
const bodyParser = require("body-parser");

// Modul pro práci se soubory (čtení/zápis JSON)
const fs = require("fs");

// Vytvoření aplikace
const app = express();

// Port, na kterém poběží server
const PORT = 3000;


// Umožní číst data z HTML formulářů (req.body)
app.use(bodyParser.urlencoded({ extended: true }));

// Umožní servírovat statické soubory (CSS, JS, obrázky)
app.use(express.static("public"));

// Nastavení šablonovacího systému EJS
app.set("view engine", "ejs");




// GET / → zobrazí úvodní stránku s formulářem
app.get("/", (req, res) => {
  // posíláme do EJS šablony název stránky
  res.render("index", { title: "Webová anketa" });
});




// POST /submit → zpracování odpovědí z formuláře
app.post("/submit", (req, res) => {

  // vytvoření objektu jedné odpovědi
  const newResponse = {
    id: Date.now(), // unikátní ID podle času
    timestamp: new Date().toISOString(), // přesný čas odeslání
    answers: req.body // všechny odpovědi z formuláře
  };

  // načtení existujícího JSON souboru
  fs.readFile("responses.json", "utf8", (err, data) => {

    // kontrola chyby při čtení souboru
    if (err) {
      console.log("Chyba při čtení souboru");
      return res.sendStatus(500);
    }

    // pole pro všechny odpovědi
    let json = [];

    // pokud soubor obsahuje data, převedeme je z JSON
    if (data) {
      json = JSON.parse(data);
    }

    // přidání nové odpovědi do pole
    json.push(newResponse);

    // uložení zpět do souboru
    fs.writeFile(
      "responses.json",
      JSON.stringify(json, null, 2), // pěkně formátovaný JSON
      (err) => {

        // kontrola chyby při zápisu
        if (err) {
          console.log("Chyba při zápisu");
          return res.sendStatus(500);
        }

        // potvrzení do konzole
        console.log("Odpověď uložena");

        // přesměrování na stránku výsledků
        res.redirect("/results");
      }
    );
  });
});


/* =========================
   VÝSLEDKY ANKETY
   ========================= */

// GET /results → zobrazení všech odpovědí
app.get("/results", (req, res) => {

  // načtení dat ze souboru
  fs.readFile("responses.json", "utf8", (err, data) => {

    // kontrola chyby při čtení
    if (err) {
      console.log("Chyba při čtení výsledků");
      return res.sendStatus(500);
    }

    // pokud nejsou data, použijeme prázdné pole
    const responses = data ? JSON.parse(data) : [];

    // vykreslení EJS šablony a předání dat
    res.render("results", {
      title: "Výsledky ankety",
      responses: responses
    });
  });
});


/* =========================
   START SERVERU
   ========================= */

// spuštění serveru na portu 3000
app.listen(PORT, () => {
  console.log(`Server běží na http://localhost:${PORT}`);
});