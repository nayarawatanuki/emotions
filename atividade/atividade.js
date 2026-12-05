const activity = document.querySelector('main > form');
const reward = document.querySelector('dialog');
const feedback = document.querySelector('#feedback');

activity.addEventListener('submit', (event) => {
  event.preventDefault();
  const answer = new FormData(activity).get('emocao');
  if (answer !== 'raiva') {
    feedback.textContent = 'Tente de novo. Observe a expressão do Hulk.';
    return;
  }

  feedback.textContent = 'Você acertou!';
  reward.showModal();
});
