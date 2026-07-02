document.getElementById('contactForm').addEventListener('submit', function(e){
  e.preventDefault();
  const name = this.querySelector('input[type="text"]').value;
  const email = this.querySelector('input[type="email"]').value;
  const message = this.querySelector('textarea').value;

  const subject = encodeURIComponent('New message from ' + name + ' — Study with Zuhaa');
  const body = encodeURIComponent(
    'Name: ' + name + '\n' +
    'Email: ' + email + '\n\n' +
    'Message:\n' + message
  );
  window.location.href = 'mailto:zuhaa2130@gmail.com?subject=' + subject + '&body=' + body;

  document.getElementById('contactConfirm').classList.add('show');
  this.reset();
});
