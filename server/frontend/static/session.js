async function updateAccount() {
  const username = document.querySelector('.username');
  if (!username) return;
  try {
    const response = await fetch('/djangoapp/session');
    if (!response.ok) return;
    const session = await response.json();
    if (!session.userName) return;

    username.textContent = session.userName;
    const logout = document.querySelector('#logout');
    logout.hidden = false;
    document.querySelectorAll('.guest-link').forEach(link => { link.hidden = true; });
    logout.addEventListener('click', async () => {
      try {
        const response = await fetch('/djangoapp/logout', {
          method: 'POST',
          headers: { 'X-CSRFToken': session.csrfToken },
        });
        if (!response.ok) throw new Error();
        window.location.reload();
      } catch {
        document.querySelector('#account-error').textContent = 'Could not log out. Please try again.';
      }
    });
  } catch {
    document.querySelector('#account-error').textContent = 'Could not check your login status.';
  }
}
updateAccount();
