const xlsx = require("xlsx");
const workbook = xlsx.readFile("MY ATTENDANCE SHEET Autumn, 26.xlsx");
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1 });
console.log(JSON.stringify(rawData.slice(0, 10), null, 2));
