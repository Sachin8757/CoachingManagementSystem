document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // MONTHLY COLLECTION
    // ==========================================

    const monthSelect =
        document.getElementById("collectionMonth");

    const monthlySearchBtn =
        document.getElementById("collectionSearch");

    const monthlyCollection =
        document.getElementById("monthlyCollection");

    const collectionLabel =
        document.getElementById("collectionLabel");


    if (monthlySearchBtn) {

        monthlySearchBtn.addEventListener("click", async function () {

            const month = monthSelect.value;

            try {

                monthlySearchBtn.disabled = true;
                monthlySearchBtn.textContent = "Searching...";


                const response = await fetch(
                    `/dashboard/collection?month=${month}`
                );


                const data = await response.json();


                console.log("Monthly Collection:", data);


                if (!data.success) {

                    alert(
                        data.message ||
                        "Unable to load collection."
                    );

                    return;
                }


                monthlyCollection.textContent =
                    "₹" +
                    Number(
                        data.collection || 0
                    ).toLocaleString("en-IN");


                const monthName =
                    monthSelect.options[
                        monthSelect.selectedIndex
                    ].text;


                collectionLabel.textContent =
                    `${monthName} Collection`;


            } catch (error) {

                console.error(
                    "Monthly collection error:",
                    error
                );

                alert(
                    "Unable to load monthly collection."
                );


            } finally {

                monthlySearchBtn.disabled = false;
                monthlySearchBtn.textContent = "Search";

            }

        });

    }



    // ==========================================
    // YEARLY COLLECTION
    // ==========================================

    const yearSelect =
        document.getElementById("collectionYear");

    const yearlySearchBtn =
        document.getElementById("yearlyCollectionSearch");

    const yearlyCollection =
        document.getElementById("yearlyCollection");

    const yearlyCollectionLabel =
        document.getElementById("yearlyCollectionLabel");


    if (yearlySearchBtn && yearSelect) {

        yearlySearchBtn.addEventListener("click", async function () {

            const year = yearSelect.value;


            try {

                yearlySearchBtn.disabled = true;
                yearlySearchBtn.textContent = "Searching...";


                const response = await fetch(
                    `/dashboard/yearly-collection?year=${encodeURIComponent(year)}`
                );


                if (!response.ok) {

                    throw new Error(
                        `Server returned ${response.status}`
                    );

                }


                const data = await response.json();


                console.log(
                    "Yearly Collection:",
                    data
                );


                if (!data.success) {

                    alert(
                        data.message ||
                        "Unable to load yearly collection."
                    );

                    return;
                }


                // Show collection amount
                yearlyCollection.textContent =
                    "₹" +
                    Number(
                        data.collection || 0
                    ).toLocaleString("en-IN");


                // Show selected year
                yearlyCollectionLabel.textContent =
                    `${year} Collection`;


            } catch (error) {

                console.error(
                    "Yearly collection error:",
                    error
                );

                alert(
                    "Unable to load yearly collection."
                );


            } finally {

                yearlySearchBtn.disabled = false;
                yearlySearchBtn.textContent = "Search";

            }

        });

    }

});


document.addEventListener("DOMContentLoaded", function () {
    const menuBtn = document.getElementById("mobileMenuBtn");
    const sidebar = document.getElementById("adminSidebar");

    if (!menuBtn || !sidebar) {
        console.error("Mobile menu button or sidebar not found!");
        return;
    }

    menuBtn.addEventListener("click", function () {
        sidebar.classList.toggle("active");

        console.log("Sidebar active:", sidebar.classList.contains("active"));
    });
});
