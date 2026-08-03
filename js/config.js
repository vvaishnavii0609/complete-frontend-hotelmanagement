/**
 * CONFIG
 * -----------------------------------------------------------
 * One place to point the frontend at your Spring Boot backend.
 * Change API_BASE_URL if your backend runs on a different host/port,
 * or if it's deployed somewhere other than localhost.
 */
window.APP_CONFIG = {
  API_BASE_URL: "http://localhost:7870",

  // Storage keys — kept centralized so nothing typos a string literal.
  STORAGE: {
    TOKEN: "hbToken",
    NAME: "hbName",
    ROLE: "hbRole",
    SEARCH: "hbSearch",       // { city, checkInDate, checkOutDate, guests }
    SELECTED_HOTEL: "hbSelectedHotel", // { hotelId, hotelName, hotelCity }
    SELECTED_ROOM: "hbSelectedRoom",   // { roomId, roomNumber, roomType, price, capacity }
    ACTIVE_BOOKING: "hbActiveBooking"  // { id, status } — the booking just created, used on payment.html
  }
};
