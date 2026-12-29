(() => {
  const contactForm = document.querySelector('#messageForm')
  const counter = document.querySelector('[data-visitor-count]')
  const service = 'https://niuge-blog-inbox.tenaciousholly257.chatgpt.site'

  if (contactForm && globalThis.crypto?.randomUUID) {
    const submit = contactForm.querySelector('button[type="submit"]')
    const status = contactForm.querySelector('[role="status"]')
    let lastContent
    let messageId
    submit.disabled = false

    contactForm.addEventListener('submit', async event => {
      event.preventDefault()
      if (submit.disabled) return
      const body = new URLSearchParams(new FormData(contactForm))
      const content = body.toString()
      if (content !== lastContent) {
        messageId = crypto.randomUUID()
        lastContent = content
      }
      body.set('id', messageId)
      submit.disabled = true
      status.removeAttribute('data-error')
      status.textContent = contactForm.dataset.sending

      try {
        const response = await fetch(contactForm.action, { method: 'POST', credentials: 'omit', body })
        if (!response.ok) {
          const reason = response.status === 429 ? 'rate' : response.status === 400 ? 'invalid' : 'error'
          status.setAttribute('data-error', '')
          status.textContent = contactForm.dataset[reason]
        } else if ((await response.json()).received === true) {
          if (new URLSearchParams(new FormData(contactForm)).toString() === content) contactForm.reset()
          lastContent = undefined
          status.textContent = contactForm.dataset.success
        } else {
          throw new Error('Message acknowledgement missing')
        }
      } catch {
        status.setAttribute('data-error', '')
        status.textContent = contactForm.dataset.error
      } finally {
        submit.disabled = false
      }
    })
  }

  async function countVisit() {
    try {
      const key = 'niuge-anonymous-visitor'
      let visitor = localStorage.getItem(key)
      if (!visitor || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(visitor)) {
        visitor = crypto.randomUUID()
        localStorage.setItem(key, visitor)
      }
      const body = new URLSearchParams({ visitor, total: counter ? '1' : '0' })
      const response = await fetch(service + '/visit', { method: 'POST', body, credentials: 'omit', keepalive: true })
      if (!counter || !response.ok) return
      const { total } = await response.json()
      if (!Number.isInteger(total) || total < 0) return
      counter.querySelector('b').textContent = new Intl.NumberFormat(document.documentElement.lang).format(total)
      counter.hidden = false
    } catch {
      // Messages and page content remain available if statistics are blocked.
    }
  }

  if (location.origin === 'https://6520874.github.io' && location.pathname.startsWith('/niuge/')) {
    if ('requestIdleCallback' in window) requestIdleCallback(countVisit, { timeout: 1800 })
    else setTimeout(countVisit, 200)
  }
})()
