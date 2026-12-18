# Injection Hub

Portal for buying and selling used / refurbished injection moulding machines.
Frontend: React (Vite) + Bootstrap. Backend: Node.js + Express.

## Run

    # Terminal 1 - API (http://localhost:5000)
    cd server && npm install && npm run dev

    # Terminal 2 - Web (http://localhost:5173)
    cd client && npm install && npm run dev

## Structure

    server/  routes/ data/ index.js
    client/src/  components/ pages/ styles/ services/

Add a new page: create it in `pages/`, add a route in `App.jsx`, add a link in `Navbar.jsx`.
