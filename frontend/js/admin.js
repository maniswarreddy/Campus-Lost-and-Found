
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

async function loadAdminClaims() {
    const adminClaims = document.getElementById("adminClaims");

    if (!token) {
        adminClaims.textContent = "Please login as admin first.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/admin/claims`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        adminClaims.innerHTML = "";

        if (!data.success) {
            adminClaims.textContent = data.message;
            return;
        }

        if (data.claims.length === 0) {
            adminClaims.textContent = "No claims available.";
            return;
        }

        data.claims.forEach(claim => {
            const card = document.createElement("div");
            card.className = "item-card";

            const title = document.createElement("h3");
            title.textContent = claim.item
                ? claim.item.title
                : "Item not available";

            const student = document.createElement("p");
            student.textContent = "Claimed by: " +
                (claim.claimedBy?.name || "Unknown");

            const message = document.createElement("p");
            message.textContent = "Message: " + claim.message;

            const status = document.createElement("p");
            status.textContent = "Status: " + claim.status;

            card.append(title, student, message, status);

            if (claim.status === "pending") {

                const approveButton = document.createElement("button");
                approveButton.textContent = "Approve";

                approveButton.addEventListener("click", () => {
                    updateClaim(claim._id, "approved");
                });

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";
                rejectButton.style.marginLeft = "10px";

                rejectButton.addEventListener("click", () => {
                    updateClaim(claim._id, "rejected");
                });

                card.append(approveButton, rejectButton);
            }

            adminClaims.appendChild(card);
        });

    } catch (error) {
        adminClaims.textContent = "Unable to load claims.";
    }
}

async function updateClaim(claimId, status) {
    try {
        const response = await fetch(
            `${API_URL}/admin/claims/${claimId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        alert(data.message);

        if (data.success) {
            loadAdminClaims();
        }

    } catch (error) {
        alert("Unable to update claim.");
    }
}

loadAdminClaims();
