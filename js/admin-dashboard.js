(function () {

    Auth.requireAdmin("../index.html");

    Nav.render({
        base: "../",
        active: "admin"
    });

    loadDashboard();

    async function loadDashboard() {

        try {

            const data = await Api.dashboard();

            drawCityChart(data.hotelsByCity);

            drawBookingChart(data.bookingStatus);

        } catch (err) {

            Utils.toast(err.message, "error");

        }

    }

    function drawCityChart(cityData) {

        const ctx = document.getElementById("cityChart");

        new Chart(ctx, {

            type: "bar",

            data: {

                labels: Object.keys(cityData),

                datasets: [{
                    label: "Hotels",
                    data: Object.values(cityData)
                }]

            }

        });

    }

    function drawBookingChart(statusData) {

        const ctx = document.getElementById("bookingChart");

        new Chart(ctx, {

            type: "pie",

            data: {

                labels: Object.keys(statusData),

                datasets: [{
                    data: Object.values(statusData)
                }]

            }

        });

    }

})();