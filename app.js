const KEY = "appnaSwaadCustomers";

function getCustomers() {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
}

function saveCustomers(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
}

function showMessage(id, text, error = false) {
    let box = document.getElementById(id);
    box.innerHTML = text;
    box.style.display = "block";
    box.style.background = error ? "#ffe8e8" : "#eaf5e9";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    }[ch]));
}

// Day validation: 1 to 31 only
function isValidDay(day) {
    return Number.isInteger(day) && day >= 1 && day <= 31;
}

// Fill customer dropdowns
function fillDropdowns() {
    let ids = ["cancelSelect", "sundaySelect", "billSelect"];
    let customers = getCustomers();

    ids.forEach(id => {
        let select = document.getElementById(id);
        if(!select) return;

        select.innerHTML = '<option value="">Select Customer</option>';

        customers.forEach(c => {
            let option = document.createElement("option");
            option.value = c.id;
            option.textContent = c.name + " - " + c.mobile;
            select.appendChild(option);
        });
    });
}

// Display all customers
function displayCustomers() {
    let table = document.getElementById("customerRows");
    if(!table) return;

    let customers = getCustomers();

    if(customers.length === 0) {
        table.innerHTML = "<tr><td colspan='5'>No Customers Found!</td></tr>";
        return;
    }

    table.innerHTML = "";

    customers.forEach(c => {
        let row = document.createElement("tr");

        [
            c.name,
            c.mobile,
            c.members,
            c.choice == 1 ? "Lunch Only" :
            c.choice == 2 ? "Dinner Only" :
            "Both Lunch and Dinner",
            c.address
        ].forEach(value => {
            let cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}

// Customer Registration
let form = document.getElementById("registerForm");

if(form) {
    form.addEventListener("submit", function(e) {
        e.preventDefault();

        let customers = getCustomers();

        if(customers.length >= 50) {
            showMessage("formMsg", "Customer Limit Full!", true);
            return;
        }

        let customer = {
            id: Date.now().toString(),
            name: document.getElementById("name").value.trim(),
            mobile: document.getElementById("mobile").value.trim(),
            address: document.getElementById("address").value.trim(),
            members: Number(document.getElementById("members").value),
            choice: Number(document.getElementById("choice").value),
            cancellations: [],
            sundays: []
        };

        if(!customer.name || !customer.address ||
           !Number.isInteger(customer.members) || customer.members < 1 ||
           ![1, 2, 3].includes(customer.choice)) {
            showMessage("formMsg", "Enter valid details!", true);
            return;
        }

        // Mobile number must be exactly 10 digits
        if(!/^[0-9]{10}$/.test(customer.mobile)) {
            showMessage("formMsg",
                "Mobile number must be exactly 10 digits", true);
            return;
        }

        if(customers.some(c => c.mobile === customer.mobile)) {
            showMessage("formMsg", "Mobile number already registered!", true);
            return;
        }

        customers.push(customer);
        saveCustomers(customers);

        showMessage("formMsg", "Customer Registered Successfully!");
        form.reset();
    });
}

// Search Customer
let searchBtn = document.getElementById("searchBtn");

if(searchBtn) {
    searchBtn.addEventListener("click", function() {
        let mobile = document.getElementById("searchMobile").value.trim();
        let customer = getCustomers().find(c => c.mobile === mobile);

        if(!customer) {
            showMessage("searchMsg", "Customer Not Found!", true);
            return;
        }

        showMessage("searchMsg",
            "<b>Customer Details</b><br>" +
            "Name: " + escapeHTML(customer.name) + "<br>" +
            "Mobile: " + escapeHTML(customer.mobile) + "<br>" +
            "Address: " + escapeHTML(customer.address) + "<br>" +
            "Members: " + customer.members + "<br>" +
            "Tiffin: " +
            (customer.choice == 1 ? "Lunch Only" :
             customer.choice == 2 ? "Dinner Only" :
             "Both Lunch and Dinner")
        );
    });
}

// Cancel Tiffin (1 to 31)
let cancelBtn = document.getElementById("cancelBtn");

if(cancelBtn) {
    cancelBtn.addEventListener("click", function() {
        let customers = getCustomers();

        let id = document.getElementById("cancelSelect").value;
        let day = Number(document.getElementById("day").value);
        let choice = Number(document.getElementById("mealChoice").value);

        let customer = customers.find(c => c.id === id);

        if(!customer || !isValidDay(day)) {
            showMessage("cancelMsg",
                "Invalid Customer or Day! Enter day from 1 to 31.", true);
            return;
        }

        if(![1, 2, 3].includes(choice)) {
            showMessage("cancelMsg", "Invalid Meal Selection!", true);
            return;
        }

        let meals = choice == 1 ? ["Lunch"] :
                    choice == 2 ? ["Dinner"] :
                    ["Lunch", "Dinner"];

        let allowed = customer.choice == 1 ? ["Lunch"] :
                      customer.choice == 2 ? ["Dinner"] :
                      ["Lunch", "Dinner"];

        if(meals.some(m => !allowed.includes(m))) {
            showMessage("cancelMsg", "Invalid Meal Selection!", true);
            return;
        }

        if(meals.some(m =>
            customer.cancellations.some(x => x.day == day && x.meal == m)
        )) {
            showMessage("cancelMsg", "Meal Already Cancelled!", true);
            return;
        }

        meals.forEach(meal => {
            customer.cancellations.push({
                day: day,
                meal: meal,
                amount: 70 * customer.members
            });
        });

        saveCustomers(customers);

        showMessage("cancelMsg",
            "Tiffin Cancelled Successfully!<br>" +
            "Day: " + day + "<br>" +
            "Deduction: Rs. " + (meals.length * 70 * customer.members)
        );
    });
}

// Sunday Special (1 to 31)
// Sunday Special (1 to 31)
let sundayBtn = document.getElementById("sundayBtn");

if(sundayBtn) {
    sundayBtn.addEventListener("click", function() {
        let customers = getCustomers();

        let id = document.getElementById("sundaySelect").value;
        let day = Number(document.getElementById("sundayDay").value);

        let customer = customers.find(c => c.id === id);

        if(!customer) {
            showMessage("sundayMsg", "Select a valid customer!", true);
            return;
        }

        // Allow dates from 1 to 31
        if(!Number.isInteger(day) || day < 1 || day > 31) {
            showMessage("sundayMsg", "Enter a date between 1 and 31!", true);
            return;
        }

        if(!Array.isArray(customer.sundays)) {
            customer.sundays = [];
        }

        if(customer.sundays.includes(day)) {
            showMessage("sundayMsg", "Sunday Special Already Added!", true);
            return;
        }

        customer.sundays.push(day);
        saveCustomers(customers);

        showMessage("sundayMsg",
            "Sunday Special Added Successfully!<br>" +
            "Date: " + day + "<br>" +
            "Extra Charge: Rs. " + (20 * customer.members)
        );
    });
}
// Generate Monthly Bill
// Generate Monthly Bill
let billBtn = document.getElementById("billBtn");

if(billBtn) {
    billBtn.addEventListener("click", function() {
        let id = document.getElementById("billSelect").value;
        let customer = getCustomers().find(c => c.id === id);

        if(!customer) {
            showMessage("billMsg", "Customer Not Found!", true);
            return;
        }

        let rate = customer.choice == 3 ? 140 : 70;

        // Billing month ke according 28, 29, 30 ya 31 rakho
        let daysInMonth = 31;
        let monthly = rate * customer.members * daysInMonth;

        let cancellations = customer.cancellations || [];

        let deduction = cancellations.reduce(
            (sum, x) => sum + x.amount, 0
        );

        // Same date par Lunch aur Dinner ko Both mein group karo
        let cancelByDay = new Map();

        cancellations.forEach(x => {
            if(!cancelByDay.has(x.day)) {
                cancelByDay.set(x.day, {
                    meals: new Set(),
                    amount: 0
                });
            }

            let entry = cancelByDay.get(x.day);
            entry.meals.add(x.meal);
            entry.amount += x.amount;
        });

        let cancelDetails = "";

        if(cancelByDay.size === 0) {
            cancelDetails = "<p>No Tiffin Cancelled</p>";
        } else {
            let days = [...cancelByDay.keys()].sort((a, b) => a - b);

            cancelDetails = "<ul>";

            days.forEach(day => {
                let entry = cancelByDay.get(day);

                let mealName =
                    entry.meals.has("Lunch") && entry.meals.has("Dinner")
                    ? "Both (Lunch + Dinner)"
                    : [...entry.meals].join(", ");

                cancelDetails +=
                    "<li><b>Date: " + escapeHTML(day) + "</b> — " +
                    escapeHTML(mealName) +
                    " | Deduction: ₹" + entry.amount + "</li>";
            });

            cancelDetails += "</ul>";
        }

        let extra = (customer.sundays || []).length *
                    20 * customer.members;

        let finalBill = monthly - deduction + extra;

        showMessage("billMsg",
            "<h3>APPNA SWAAD</h3>" +
            "Customer: " + escapeHTML(customer.name) + "<br>" +
            "Members: " + customer.members + "<br>" +
            "Monthly Charge: ₹" + monthly + "<br>" +
            "<hr>" +
            "<h4>Cancellation Details</h4>" +
            cancelDetails +
            "Total Cancellation Deduction: ₹" + deduction + "<br>" +
            "Sunday Special: ₹" + extra + "<hr>" +
            "<b>Final Bill: ₹" + finalBill + "</b>"
        );
    });
}
// Run on every page
document.addEventListener("DOMContentLoaded", function() {
    fillDropdowns();
    displayCustomers();
});