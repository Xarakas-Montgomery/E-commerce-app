
const bcrypt = require('bcrypt');

const newPassword = 'ChooseYourNewPassword123!';

async function testPassword() {
  // Generate a new hash
  const hash = await bcrypt.hash(newPassword, 10);

  console.log('Generated hash:', hash);

  // Verify that the password matches its hash
  const match = await bcrypt.compare(newPassword, hash);

  console.log('Password matches:', match);
}

testPassword();
