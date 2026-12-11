/* =========================================================
   FAROUK — Sheep catalogue (edit to add / remove sheep)
   status: "available" | "reserved" | "sold"
   photo:  optional path to a real photo, e.g. "assets/sheep-101.jpg"
   ========================================================= */
window.FAROUK_BREEDS = {
  ouled_djellal: { ar: "أولاد جلال", fr: "Ouled Djellal", wool: "#f6f1e4", face: "#f3e9d6" },
  rembi:         { ar: "الرمبي",      fr: "Rembi",          wool: "#efe3c8", face: "#8a5a3c" },
  hamra:         { ar: "الحمراء",     fr: "Hamra",          wool: "#e8d3b0", face: "#7b3f22" },
  sidaoun:       { ar: "السيداون",   fr: "Sidaoun",        wool: "#3a3330", face: "#1f1a18" },
  dman:          { ar: "الدمان",      fr: "D'man",          wool: "#5b4636", face: "#2c211a" },
  berbere:       { ar: "البربري",     fr: "Berbère",        wool: "#f1ece2", face: "#c7b199" }
};

window.FAROUK_SHEEP = [
  { id: 101, breed: "ouled_djellal", weight: 62, age: 14, horns: true,  price: 135000, status: "available", photo: "" },
  { id: 102, breed: "ouled_djellal", weight: 75, age: 18, horns: true,  price: 165000, status: "available", photo: "" },
  { id: 103, breed: "ouled_djellal", weight: 88, age: 24, horns: true,  price: 210000, status: "reserved",  photo: "" },
  { id: 104, breed: "rembi",         weight: 70, age: 16, horns: true,  price: 155000, status: "available", photo: "" },
  { id: 105, breed: "rembi",         weight: 82, age: 22, horns: true,  price: 189000, status: "available", photo: "" },
  { id: 106, breed: "hamra",         weight: 55, age: 12, horns: false, price: 118000, status: "available", photo: "" },
  { id: 107, breed: "hamra",         weight: 64, age: 15, horns: true,  price: 142000, status: "available", photo: "" },
  { id: 108, breed: "sidaoun",       weight: 50, age: 12, horns: false, price: 98000,  status: "available", photo: "" },
  { id: 109, breed: "dman",          weight: 48, age: 11, horns: false, price: 92000,  status: "sold",      photo: "" },
  { id: 110, breed: "berbere",       weight: 45, age: 10, horns: true,  price: 85000,  status: "available", photo: "" },
  { id: 111, breed: "ouled_djellal", weight: 95, age: 26, horns: true,  price: 240000, status: "available", photo: "" },
  { id: 112, breed: "rembi",         weight: 66, age: 14, horns: false, price: 145000, status: "available", photo: "" }
];
