// EDU DECH – e-mail o zamluvené škole z aplikace pro instruktory.
// Vložte do tabulky škol: Rozšíření › Apps Script, uložte a nasaďte jako Webová aplikace
// (Spustit jako: já, Přístup: kdokoli). Adresu aplikace (končí /exec) zapište do NOTIFY_URL ve wrangler.jsonc.
const KOMU = ['matyrossart@gmail.com', 'zdenka.cutakova@gmail.com'];

function doPost(e) {
  const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const predmet = String(d.predmet || 'EDU DECH: žádost o školu').slice(0, 200);
  const text = String(d.text || '').slice(0, 3000);
  if (text) MailApp.sendEmail(KOMU.join(','), predmet, text, { name: 'EDU DECH Instruktoři' });
  return ContentService.createTextOutput('ok');
}

// Jednou spusťte ručně (Spustit › test), aby Google povolil odesílání e-mailů.
function test() {
  MailApp.sendEmail(KOMU.join(','), 'EDU DECH: zkouška upozornění', 'Takhle bude vypadat e-mail, když si instruktor zamluví školu.', { name: 'EDU DECH Instruktoři' });
}
