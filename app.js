import { createApp } from "vue";

const API_URL = import.meta.env.DEV
  ? "http://127.0.0.1:8000/api/index.php"
  : import.meta.env.VITE_API_URL || `${import.meta.env.BASE_URL}catalog.json`;

function loadCart(availableProducts) {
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

      const product = availableProducts.find((item) => item.id === savedItem.id);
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
      products: [],
      productsLoading: true,
      productsError: "",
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
      cart: [],
      announcement: "",
      announcementTimer: null,
      booking: {
        name: "",
        phone: "",
        model: ""
      },
      bookingMessage: ""
    };
  },
  mounted() {
    this.loadProducts();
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
    async loadProducts() {
      this.productsLoading = true;
      this.productsError = "";
      try {
        const response = await fetch(API_URL);
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || `HTTP ${response.status}`);
        }
        if (!payload || !Array.isArray(payload.data)) {
          throw new TypeError("API повернув некоректний формат каталогу.");
        }

        this.products = payload.data;
        this.cart = loadCart(this.products);
        if (!this.booking.model && this.products.length > 0) {
          this.booking.model = this.products[0].name;
        }
      } catch (error) {
        console.error("Не вдалося завантажити каталог з API.", error);
        this.productsError = "Не вдалося завантажити каталог. Перевірте з'єднання із сервером.";
      } finally {
        this.productsLoading = false;
      }
    },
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
