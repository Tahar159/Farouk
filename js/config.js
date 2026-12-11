/* =========================================================
   FAROUK — Site settings (edit this file to customise)
   ========================================================= */
window.FAROUK_CONFIG = {
  // WhatsApp number that receives orders, international format, no "+" or spaces.
  // Example: 0555 12 34 56  ->  "213555123456"
  whatsappNumber: "213555123456",

  // Phone shown on the website
  phoneDisplay: "0555 12 34 56",

  // Optional: email shown on the website
  email: "contact@farouk.dz",

  // Optional: a URL that receives every order as JSON (POST), e.g. a Google Apps
  // Script web app linked to a Google Sheet, Formspree, etc. Leave "" to disable.
  orderEndpoint: "",

  // Date of Eid al-Adha (used for the countdown and the installment deadline)
  eidDate: "2027-05-16T08:00:00",

  // Installment rules (no interest)
  installments: {
    minDownPaymentPercent: 30,   // minimum down payment to reserve
    allowedMonths: [1, 2, 3, 4, 5], // number of monthly payments offered
    reservationDeposit: 5000      // DZD — fixed deposit to hold a sheep for 48h
  },

  // Delivery price per zone (DZD). 0 = free.
  delivery: {
    pickup: 0,
    local: 1500,
    national: 3500
  },

  // Your home wilaya (delivery is "local" there)
  homeWilaya: 17 // Djelfa
};
