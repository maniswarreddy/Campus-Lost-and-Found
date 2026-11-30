
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

async function loadMyClaims() {
    const claimsList = document.getElementById("claimsList");

    if (!token) {
        claimsList.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/claims/my-claims`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        claimsList.innerHTML = "";

        if (data.success && data.claims.length > 0) {

            data.claims.forEach(claim => {
                const card = document.createElement("div");
                card.className = "item-card";

                const title = document.createElement("h3");
                title.textContent = claim.item
                    ? claim.item.title
                    : "Item not available";

                const message = document.createElement("p");
                message.textContent = "Message: " + claim.message;

                const status = document.createElement("p");
                status.textContent = "Claim Status: " + claim.status;

                card.append(title, message, status);
                claimsList.appendChild(card);
            });

        } else {
            claimsList.textContent = "You have not submitted any claims.";
        }

    } catch (error) {
        claimsList.textContent = "Unable to load claims.";
    }
}

loadMyClaims();
