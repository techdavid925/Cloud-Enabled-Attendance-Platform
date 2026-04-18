window.addEventListener("DOMContentLoaded", () => {
    // Token check
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login first ❌");
        window.location.href = "login.html";
        return;
    }

    // Role display
    const params = new URLSearchParams(window.location.search);
    const role = params.get("role");
    document.getElementById("roleDisplay").innerText = `Logged in as: ${role.toUpperCase()}`;

    // Panels show
    if(role === "admin") document.getElementById("adminPanel").style.display = "block";
    else if(role === "user") document.getElementById("userPanel").style.display = "block";
    else if(role === "guest") document.getElementById("guestPanel").style.display = "block";

    // Logout button
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("token");
            window.location.href = "login.html";
        });
    }

    // Profile update
    const profileForm = document.getElementById("profileForm");
    const profileMsg = document.getElementById("profileMsg");
    profileForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullName = document.getElementById("fullName").value;
        const email = document.getElementById("email").value;

        const response = await fetch("http://localhost:3000/profile", {
            method: "PUT",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": token
            },
            body: JSON.stringify({ fullName, email })
        });

        const data = await response.json();
        profileMsg.innerText = data.message;
    });
});

const passwordForm = document.getElementById("passwordForm");
const passwordMsg = document.getElementById("passwordMsg");

passwordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const oldPassword = document.getElementById("oldPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first ❌");
        window.location.href = "login.html";
        return;
    }

    const response = await fetch("http://localhost:3000/change-password", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": token
        },
        body: JSON.stringify({ oldPassword, newPassword })
    });

    const data = await response.json();
    passwordMsg.innerText = data.message;

    // Optional: reset form
    passwordForm.reset();
});