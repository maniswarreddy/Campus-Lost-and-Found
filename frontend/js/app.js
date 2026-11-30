
const API_URL = "http://localhost:5000/api";

let token = localStorage.getItem("token") || "";

// DISPLAY MESSAGE
function showMessage(message) {
    document.getElementById("message").textContent = message;
}

// LOGIN
document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.success) {
            token = data.token;
            localStorage.setItem("token", token);
            showMessage("Login successful!");
        } else {
            showMessage(data.message);
        }
    } catch (error) {
        showMessage("Unable to connect to server.");
    }
});

// DISPLAY ITEMS
async function loadItems() {
    const search = document.getElementById("searchInput").value;
    const type = document.getElementById("typeFilter").value;

    const params = new URLSearchParams();

    if (search) params.append("search", search);
    if (type) params.append("type", type);

    try {
        const response = await fetch(`${API_URL}/items?${params.toString()}`);
        const data = await response.json();

        const itemsList = document.getElementById("itemsList");
        itemsList.innerHTML = "";

        if (data.success && data.items.length > 0) {
            data.items.forEach(item => {
                const card = document.createElement("div");
                card.className = "item-card";

                const title = document.createElement("h3");
                title.textContent = item.title;

                const description = document.createElement("p");
                description.textContent = item.description;

                const category = document.createElement("p");
                category.textContent = "Category: " + item.category;

                const location = document.createElement("p");
                location.textContent = "Location: " + item.location;

                const typeText = document.createElement("p");
                typeText.textContent = "Type: " + item.type;

                const status = document.createElement("p");
                status.textContent = "Status: " + item.status;

                
card.append(title, description, category, location, typeText, status);

// CLAIM BUTTON FOR FOUND ITEMS
if (item.type === "found" && item.status === "active") {

    const claimButton = document.createElement("button");
    claimButton.textContent = "Claim Item";

    claimButton.addEventListener("click", async function() {

        if (!token) {
            showMessage("Please login first.");
            return;
        }

        const message = prompt("Why are you claiming this item?");

        if (!message) return;

        try {
            const response = await fetch(`${API_URL}/claims`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    itemId: item._id,
                    message: message
                })
            });

            const data = await response.json();
            showMessage(data.message);

        } catch (error) {
            showMessage("Unable to submit claim.");
        }
    });

    card.appendChild(claimButton);
}

itemsList.appendChild(card);

            });
        } else {
            itemsList.textContent = "No items found.";
        }
    } catch (error) {
        showMessage("Unable to load items. Check your server.");
    }
}

// SEARCH BUTTON
document.getElementById("searchBtn").addEventListener("click", loadItems);

// REPORT NEW ITEM
document.getElementById("reportForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!token) {
        showMessage("Please login before reporting an item.");
        return;
    }

    const item = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        category: document.getElementById("category").value,
        location: document.getElementById("location").value,
        date: document.getElementById("date").value,
        type: document.getElementById("itemType").value
    };

    try {
        const response = await fetch(`${API_URL}/items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(item)
        });

        const data = await response.json();

        if (data.success) {
            showMessage("Item reported successfully!");
            document.getElementById("reportForm").reset();
            loadItems();
        } else {
            showMessage(data.message);
        }
    } catch (error) {
        showMessage("Unable to submit item.");
    }
});

// LOAD ITEMS WHEN PAGE OPENS
loadItems();

// LOGOUT FUNCTION
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
        localStorage.removeItem("token");
        alert("Logged out successfully!");
        window.location.reload();
    });
}
