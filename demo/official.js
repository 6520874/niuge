const copyName = document.querySelector('[data-copy-name]')
const gameName = document.querySelector('#officialGameName')
const copyStatus = document.querySelector('.officialStatus')

copyName.hidden = false
copyName.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(gameName.value)
    copyStatus.textContent = copyName.dataset.copied
  } catch {
    gameName.focus()
    gameName.select()
    copyStatus.textContent = copyName.dataset.selected
  }
})
