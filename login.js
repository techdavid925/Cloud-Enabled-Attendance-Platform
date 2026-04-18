window.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");

    form.addEventListener("submit", async function(e) {
        e.preventDefault(); // Form submit ko rok do

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        const response = await fetch("http://localhost:3000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        alert(data.message); // Login successful / wrong password

        if (data.token) {
            localStorage.setItem("token", data.token);
            window.location.href = "dashboard.html?role=" + data.role; // Dashboard redirect
        }
    });
});
