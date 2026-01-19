<template>
  <footer class="footer">
    <div class="container footer-content">
      <p class="copyright">
        © {{ new Date().getFullYear() }} • Créé par 
        <a 
          href="https://flrxnt.com" 
          target="_blank" 
          rel="noopener noreferrer"
          class="footer-link"
        >
          flrxnt
        </a>
      </p>
      
      <nav class="footer-nav">
        <NuxtLink to="/legal" class="footer-link">
          Mentions légales
        </NuxtLink>
        <span class="divider">•</span>
        <NuxtLink to="/contact" class="footer-link">
          Contact
        </NuxtLink>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: auto;
  padding: 1.5rem 0;
  border-top: 1px solid var(--color-border);
}

.footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  text-align: center;
}

.copyright {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.footer-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.footer-link {
  color: var(--color-text-muted);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.footer-link:hover {
  color: var(--color-accent);
}

.divider {
  color: var(--color-border);
}

@media (min-width: 640px) {
  .footer-content {
    flex-direction: row;
    justify-content: space-between;
  }
}
</style>
