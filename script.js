const sidebar = document.querySelector(".sidebar");
const filter_toggle = document.querySelector(".filter-toggle");
const close_filter = document.querySelector(".close-filter");
const overlay = document.querySelector(".sidebar-overlay");
const count = document.querySelector('.cart-count')




filter_toggle.addEventListener('click', function () {
    sidebar.classList.add("active")
    overlay.classList.add('active')
})

close_filter.addEventListener('click', function () {
    sidebar.classList.remove('active')
    overlay.classList.remove('active')
})

overlay.addEventListener('click', function () {
    if (event.target === overlay) {
        sidebar.classList.remove("active");
        overlay.classList.remove("active");
    }
})

const buttons = document.querySelectorAll(".add-cart");

let cart = [];
buttons.forEach(function (button) {
    
    button.addEventListener('click', function () {
        const productCard = button.closest(".product-card") || button.closest('.featured-product')
        const id = productCard.dataset.id
        const title = productCard.dataset.title
        const price = productCard.dataset.price
        const image = productCard.dataset.image

        const product = { id, title, price, image, quantity: 1 }
        
        const existingProduct = cart.find(item => item.id === id)

        if (existingProduct) {
            existingProduct.quantity++
        } else {
            cart.push(product);
        }

        

        console.log(cart)
        
        const totalQuantity = cart.reduce(
          (sum, item) => sum + item.quantity,
          0
        );
        count.textContent = totalQuantity;


        renderCart();
    })
})

const cartIcon = document.querySelector(".cart-icon");
const dropDown = document.querySelector(".cart-dropdown");

function renderCart() {
    dropDown.innerHTML = ''
    let total = 0

    if (cart.length === 0) {
        dropDown.innerHTML = '<p>Your cart is empty</p>';
        return
    }

    for (let i = 0; i < cart.length; i++) {
        const item = document.createElement('div')

        item.classList.add('cart-item')

        item.innerHTML = `<img src="${cart[i].image}" alt="${cart[i].title}" />
        <p>${cart[i].title}</p>
        <p>${cart[i].price} x ${cart[i].quantity}</p>
        <button class="remove-item" data-id="${cart[i].id}">✕</button>
        `;
        dropDown.appendChild(item);

        total += parseFloat(cart[i].price) * cart[i].quantity
    }
    
    const totalDiv = document.createElement('div')
    totalDiv.classList.add('cart-total')
    totalDiv.innerHTML = `<strong>Total: $${total.toFixed(2)}</strong>`;
    dropDown.appendChild(totalDiv)
}

cartIcon.addEventListener('click', function () {
    console.log("Cart clicked");
    dropDown.classList.toggle('active')
})

document.addEventListener("click", function (e) {
  
  if (!cartIcon.contains(e.target) && !dropDown.contains(e.target)) {
    dropDown.classList.remove("active");
  }
});


dropDown.addEventListener("click", function (e) {
    e.stopPropagation();
  if (e.target.classList.contains("remove-item")) {
    const id = e.target.dataset.id;

    
    const product = cart.find((item) => item.id === id);

    if (product) {
      
      if (product.quantity > 1) {
        product.quantity--;
      } else {
        
        cart = cart.filter((item) => item.id !== id);
      }
    }

    
    renderCart();

    
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    count.textContent = totalQuantity;
  }
});


// select category-only checkboxes (was: all checkboxes)
const categoryBoxes = document.querySelectorAll(".filter-category input[type='checkbox']");
const priceBoxes = document.querySelectorAll(".filter-price input[type='checkbox']");
const products = document.querySelectorAll('.product-card');

// attach listeners to both sets
categoryBoxes.forEach(cb => cb.addEventListener('change', applyFilters));
priceBoxes.forEach(cb => cb.addEventListener('change', applyFilters));

function applyFilters() {
  // only categories from categoryBoxes (fix)
  const activeCategories = Array.from(categoryBoxes)
    .filter(cb => cb.checked)
    .map(cb => cb.value.toLowerCase()); // normalize case

  // price ranges from priceBoxes
  const activePrices = Array.from(priceBoxes)
    .filter(cb => cb.checked)
    .map(cb => cb.value);

  products.forEach(product => {
    const category = (product.dataset.category || "").toLowerCase();
    const price = parseFloat(product.dataset.price);

    // category match: either no categories selected OR the product's category is in the active list
    const matchCategory = activeCategories.length === 0 || activeCategories.includes(category);

    // price match
    let matchPrice = false;
    if (activePrices.length === 0) {
      matchPrice = true; // no price filter applied
    } else {
      for (const range of activePrices) {
        if (
          (range === "under-20" && price < 20) ||
          (range === "20-100" && price >= 20 && price <= 100) ||
          (range === "100-200" && price > 100 && price <= 200) ||
          (range === "over-200" && price > 200)
        ) {
          matchPrice = true;
          break; // no need to check more ranges
        }
      }
    }

    // final decision
    if (matchCategory && matchPrice) {
      product.style.display = ""; // let CSS decide (instead of forcing 'block')
    } else {
      product.style.display = "none";
    }
  });
}
