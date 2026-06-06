const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");
const mysql = require("mysql2/promise");

const dbConfig = {
  host: "database-1.cn2m46aawcqi.us-east-2.rds.amazonaws.com",
  port: 3306,
  user: "admin",
  password: "Bsfncd$2026",
  database: "digicartorio"
};

const INPUT_DIR = path.join(__dirname, "entrada");

const getMatch = (regex, text) => {
  const m = text.match(regex);
  return m ? m[1] : null;
};

function extractMetrics(block) {
  const metrics = {};
  for (let i = 1; i <= 19; i++) {
    const code = String(i).padStart(2, "0");

    const line = block
      .split(/\r?\n/)
      .find(l => l.startsWith(`(${code})`));

    console.log(line);

    if (line == null) { continue } ;
    const line2 = line.replaceAll(", ", " ").concat(".");
    console.log(line2);

    if (line == null) {
      continue;
    }

        const regex = new RegExp(`\\(${code}\\).*?(-?)\\s*R?\\$?\\s*([\\d\\.,]+)`);
    const match = line2.match(regex);
    let valueMatch = line2?.match(/(-?)R\$\s*([\d\.,]+)/);


    console.log(valueMatch);

    if (valueMatch == null) {
      valueMatch = match;
    }

    if (code == "05") {
      console.log("********");
      console.log(line2.includes(`(${code})`));
            console.log("********");
      console.log("regex:" , regex);
      console.log("block:", line2);
      console.log("valueMatch:", valueMatch);
      console.log("********");
    }
    //metrics[`m${code}`] = getMatch(regex, line2); 

    if (true) {
    const sinal = valueMatch[1] === "-" ? -1 : 1;
    const valor = valueMatch[2].replaceAll(".", "").replace(",", ".");
      if (isNaN(valor)) 
        { metrics[`m${code}`] = null; }
    else
        { metrics[`m${code}`] = sinal * parseFloat(valor);; }

    } else {
      if (code == "05") {
        console.log("*********************");
        console.log(line2);
        console.log("*********************");
      }
    metrics[`m${code}`] = null;
    }
  }
  return metrics;
}

function parseText(text) {
  const registros = [];
  const blocos = text.split(/\n(?=[A-ZÁÉÍÓÚÃÕÇ ]+ - )/);

  for (const bloco of blocos) {
    const cidade = getMatch(/^([A-ZÁÉÍÓÚÃÕÇ ]+)\s-/, bloco);
    if (!cidade) continue;
    // if (cidade == "FUNDO DO REGISTRO CIVIL" )   continue;

    const cns = getMatch(/CNS\s*(\d+)/, bloco);
    const delegado = getMatch(/-\s*([A-ZÁÉÍÓÚÃÕÇ ]+)\s*-\s*CPF/, bloco);
    const cpf = getMatch(/CPF\s*([\d\*.-]+)/, bloco);

    const mes_ref = getMatch(/MÊS\s*([\d\*.-]+)/, bloco);
    console.log("mes_ref: " + mes_ref);
    let posicao = 0
    posicao = bloco.indexOf("MÊS ");
    console.log ("posição: " + posicao);
    if (posicao > 0 ) { posicao += 4; }
    else {
          posicao = bloco.indexOf("/202");
          if ( posicao > -1 ) {
            console.log("nova posicao: " + posicao);
            posicao -= 2
          }
    }
    const ano_mes = bloco.substring(posicao , posicao + 7);
    console.log("ano_mes: " + ano_mes);
    console.log("Bloco: " + bloco);

    let tipo_repasse = null;
    if (bloco.includes("ATOS PRETÉRITOS")) {
      tipo_repasse = "atos_preteritos";
    } else if (bloco.includes("REPASSE DE ATOS GRATUITOS")) {
      tipo_repasse = "repasse_mensal";
    }

    const metrics = extractMetrics(bloco);
    const { uuidv7 } = require('uuidv7');
    const uuid = uuidv7();
console.log(uuid); 
console.log(`UUID: ${uuid}`);

    registros.push({
      uuid, cidade,
      cns,
      delegado,
      cpf,
      tipo_repasse,
      ano_mes,
      ...metrics
    });


    
  }

  return registros;
}

function uuidToBin(uuid2) {
  // remove os hífens
  console.log(uuid2);
  if (uuid2 === undefined ) {
      console.log("uuid2 undefined");
  }
  const hex = uuid2.replace(/-/g, '');

  // converte para buffer (16 bytes)
  return Buffer.from(hex, 'hex');
}

async function insertData(data) {
  const connection = await mysql.createConnection(dbConfig);

    console.log("***************************");
    console.log(data)
    console.log("***************************");


  const query = `
    INSERT INTO digicartorio.transfers ( id,
      cidade, cns, delegado, cpf, tipo_repasse, ano_mes,
      m01,m02,m03,m04,m05,m06,m07,m08,m09,m10,
      m11,m12,m13,m14,m15,m16,m17,m18,m19
    ) VALUES ?  `;

  const values = data.map(r => [ uuidToBin(r.uuid), 
    r.cidade, r.cns, r.delegado, r.cpf, r.tipo_repasse, r.ano_mes,
    r.m01,r.m02,r.m03,r.m04,r.m05,r.m06,r.m07,r.m08,r.m09,r.m10,
    r.m11,r.m12,r.m13,r.m14,r.m15,r.m16,r.m17,r.m18,r.m19
  ]);


  await connection.query(query, [values]);
  
  await connection.end();
}

async function main() {
  const files = fs.readdirSync(INPUT_DIR);

  for (const file of files) {
    if (!file.endsWith(".pdf")) continue;

    const filePath = path.join(INPUT_DIR, file);
    const dataBuffer = fs.readFileSync(filePath);

    const pdfData = await pdf(dataBuffer);
    const registros = parseText(pdfData.text);

    console.log(`Arquivo: ${file} | Registros: ${registros.length}`);
    await insertData(registros);
  }

  console.log("Importação concluída!");
}

main().catch(console.error);
