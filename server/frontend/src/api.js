export async function request(path, data) {
  let options = {};
  if (data !== undefined) {
    const sessionResponse = await fetch('/djangoapp/session');
    if (!sessionResponse.ok) throw new Error('Could not start a session.');
    const { csrfToken } = await sessionResponse.json();
    options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
      body: JSON.stringify(data),
    };
  }
  const response = await fetch('/djangoapp/' + path, options);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || 'The request could not be completed.');
  return payload;
}
