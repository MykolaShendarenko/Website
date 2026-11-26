import { createApp } from "vue";

const products = [
  {
    id: 1,
    name: "Apex Monza GT",
    category: "sport",
    categoryLabel: "Спорткар",
    price: 145000,
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80",
    specs: ["3.1 с", "640 к.с.", "4.0L V8"],
    specLabels: ["0–100", "Потужність", "Двигун"]
  },
  {
    id: 2,
    name: "Apex Volt Aero",
    category: "electric",
    categoryLabel: "Електромобіль",
    price: 110000,
    image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=800&q=80",
    specs: ["2.7 с", "620 км", "100 кВт"],
    specLabels: ["0–100", "Запас ходу", "Батарея"]
  },
  {
    id: 3,
    name: "Apex Terra X-Force",
    category: "suv",
    categoryLabel: "Позашляховик",
    price: 128000,
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
    specs: ["4.4 с", "510 к.с.", "AWD"],
    specLabels: ["0–100", "Потужність", "Привід"]
  },
  {
    id: 4,
    name: "Apex Spectre S",
    category: "sport",
    categoryLabel: "Спорткар",
    price: 132000,
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    specs: ["3.4 с", "580 к.с.", "Biturbo"],
    specLabels: ["0–100", "Потужність", "Двигун"]
  },
  {
    id: 5,
    name: "Apex Eon GT",
    category: "electric",
    categoryLabel: "Електромобіль",
    price: 98000,
    image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80",
    specs: ["3.8 с", "540 км", "88 кВт"],
    specLabels: ["0–100", "Запас ходу", "Батарея"]
  },
  {
    id: 6,
    name: "Apex Summit LX",
    category: "suv",
    categoryLabel: "Позашляховик",
    price: 154000,
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
    specs: ["4.1 с", "560 к.с.", "AWD"],
    specLabels: ["0–100", "Потужність", "Привід"]
  },
  {
    id: 7,
    name: "Apex Vortex R",
    category: "sport",
    categoryLabel: "Спорткар",
    price: 178000,
    image: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80",
    specs: ["2.9 с", "710 к.с.", "V8 Twin Turbo"],
    specLabels: ["0–100", "Потужність", "Двигун"]
  },
  {
    id: 8,
    name: "Apex Terra E",
    category: "electric",
    categoryLabel: "Електромобіль",
    price: 121000,
    image: "https://images.unsplash.com/photo-1592805723127-0047d6b3b8c5?auto=format&fit=crop&w=800&q=80",
    specs: ["4.6 с", "590 км", "102 кВт"],
    specLabels: ["0–100", "Запас ходу", "Батарея"]
  }
];

function loadCart() {
  try {
    const savedCart = localStorage.getItem("apex-motors-cart");
    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart)) throw new TypeError("Формат кошика має бути масивом.");

    let invalidItemCount = 0;
    const cart = parsedCart.reduce((items, savedItem) => {
      if (!savedItem || typeof savedItem !== "object" || Array.isArray(savedItem)) {
        invalidItemCount += 1;
        return items;
      }

      const product = products.find((item) => item.id === savedItem.id);
      if (product && Number.isSafeInteger(savedItem.quantity) && savedItem.quantity > 0) {
        items.push({ ...product, quantity: savedItem.quantity });
      } else {
        invalidItemCount += 1;
      }
      return items;
    }, []);

    if (invalidItemCount > 0) {
      console.warn(`Кошик містить некоректних записів: ${invalidItemCount}.`);
    }

    return cart;
  } catch (error) {
    console.error("Не вдалося прочитати кошик із localStorage.", error);
    return [];
  }
}

const ProductCard = {
  props: {
    product: {
      type: Object,
      required: true
    }
  },
  emits: ["add-to-cart"],
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }).format(price);
    }
  },
  template: `
    <article class="car-card">
      <div class="car-img-wrap">
        <span class="car-tag">{{ product.categoryLabel }}</span>
        <img :src="product.image" :alt="product.name" loading="lazy">
      </div>
      <div class="car-body">
        <h2 class="car-name">{{ product.name }}</h2>
        <div class="specs-grid">
          <div v-for="(spec, index) in product.specs" :key="product.id + '-' + index" class="spec-item">
            <small>{{ product.specLabels[index] }}</small><span>{{ spec }}</span>
          </div>
        </div>
        <div class="car-footer">
          <span class="car-price">{{ formatPrice(product.price) }}</span>
          <button class="btn btn-primary add-to-cart-button" type="button" @click="$emit('add-to-cart', product)">До кошика</button>
        </div>
      </div>
    </article>
  `
};

const CartItem = {
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  emits: ["change-quantity", "remove"],
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }).format(price);
    }
  },
  template: `
    <article class="cart-item">
      <img class="cart-item-image" :src="item.image" :alt="item.name" loading="lazy">
      <div class="cart-item-info">
        <span class="cart-item-category">{{ item.categoryLabel }}</span>
        <h2>{{ item.name }}</h2>
        <strong class="cart-item-price">{{ formatPrice(item.price) }}</strong>
      </div>
      <div class="quantity-control" :aria-label="'Кількість: ' + item.quantity">
        <button type="button" :aria-label="'Зменшити кількість ' + item.name" :disabled="item.quantity <= 1" @click="$emit('change-quantity', item.id, -1)">−</button>
        <span>{{ item.quantity }}</span>
        <button type="button" :aria-label="'Збільшити кількість ' + item.name" @click="$emit('change-quantity', item.id, 1)">+</button>
      </div>
      <strong class="cart-item-subtotal">{{ formatPrice(item.price * item.quantity) }}</strong>
      <button class="remove-item" type="button" :aria-label="'Видалити ' + item.name + ' з кошика'" @click="$emit('remove', item.id)">Видалити</button>
    </article>
  `
};

createApp({
  components: {
    ProductCard,
    CartItem
  },
  data() {
    return {
      products,
      categories: [
        { value: "all", label: "Всі моделі" },
        { value: "sport", label: "Спорткари" },
        { value: "suv", label: "Позашляховики" },
        { value: "electric", label: "Електромобілі" }
      ],
      selectedCategory: "all",
      searchQuery: "",
      currentPage: "home",
      menuOpen: false,
      cart: loadCart(),
      announcement: "",
      announcementTimer: null,
      booking: {
        name: "",
        phone: "",
        model: products[0].name
      },
      bookingMessage: ""
    };
  },
  computed: {
    filteredProducts() {
      const query = this.searchQuery.toLocaleLowerCase("uk");
      return this.products.filter((product) => {
        const matchesCategory = this.selectedCategory === "all" || product.category === this.selectedCategory;
        const matchesName = product.name.toLocaleLowerCase("uk").includes(query);
        return matchesCategory && matchesName;
      });
    },
    cartCount() {
      return this.cart.reduce((count, item) => count + item.quantity, 0);
    },
    cartTotal() {
      return this.cart.reduce((total, item) => total + item.price * item.quantity, 0);
    }
  },
  watch: {
    cart: {
      deep: true,
      handler(cart) {
        try {
          localStorage.setItem("apex-motors-cart", JSON.stringify(cart));
        } catch (error) {
          console.error("Не вдалося зберегти кошик у localStorage.", error);
          this.showAnnouncement("Не вдалося зберегти кошик у цьому браузері.");
        }
      }
    }
  },
  methods: {
    navigate(page) {
      this.currentPage = page;
      this.menuOpen = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    addToCart(product) {
      const cartItem = this.cart.find((item) => item.id === product.id);
      if (cartItem) {
        cartItem.quantity += 1;
      } else {
        this.cart.push({ ...product, quantity: 1 });
      }
      this.showAnnouncement(`${product.name} додано до кошика`);
    },
    changeQuantity(id, amount) {
      const item = this.cart.find((cartItem) => cartItem.id === id);
      if (!item) return;
      item.quantity = Math.max(1, item.quantity + amount);
    },
    removeFromCart(id) {
      this.cart = this.cart.filter((item) => item.id !== id);
    },
    resetFilters() {
      this.selectedCategory = "all";
      this.searchQuery = "";
    },
    formatPrice(price) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }).format(price);
    },
    showAnnouncement(message) {
      this.announcement = message;
      window.clearTimeout(this.announcementTimer);
      this.announcementTimer = window.setTimeout(() => {
        this.announcement = "";
      }, 2600);
    },
    submitBooking() {
      this.bookingMessage = `Дякуємо, ${this.booking.name}! Ми зв'яжемося з вами щодо ${this.booking.model}.`;
      this.booking.name = "";
      this.booking.phone = "";
    }
  }
}).mount("#app");
