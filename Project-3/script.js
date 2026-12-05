const billingButtons = {
  monthly: document.getElementById("monthly"),
  yearly: document.getElementById("yearly")
};

const prices = document.querySelectorAll(".price");
const units = document.querySelectorAll(".unit");

function setBillingPeriod(period) {
  prices.forEach((price) => {
    price.textContent = Number(price.dataset[period]).toLocaleString("en-IN");
  });

  units.forEach((unit) => {
    unit.textContent = period === "monthly" ? "per month" : "per year";
  });

  Object.entries(billingButtons).forEach(([key, button]) => {
    const isActive = key === period;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

billingButtons.monthly.addEventListener("click", () => setBillingPeriod("monthly"));
billingButtons.yearly.addEventListener("click", () => setBillingPeriod("yearly"));

setBillingPeriod("monthly");