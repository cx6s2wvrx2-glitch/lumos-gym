import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM = 'LUMOS GYM <onboarding@resend.dev>'

export async function sendWelcomeEmail(to: string, name: string) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Καλώς ήρθες στο LUMOS GYM!',
    html: `
      <div style="background:#0A0A0A;padding:40px;font-family:sans-serif;color:#F5F5F5;max-width:600px;margin:0 auto">
        <h1 style="color:#D4A843;letter-spacing:0.1em">LUMOS GYM</h1>
        <h2 style="color:#F5F5F5">Καλώς ήρθες, ${name}!</h2>
        <p style="color:#888888">Ο λογαριασμός σου δημιουργήθηκε επιτυχώς.</p>
        <p style="color:#888888">Το επόμενο βήμα είναι να επιλέξεις το πακέτο σου και να κλείσεις τις σταθερές εβδομαδιαίες ώρες προπόνησής σου.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/membership" style="display:inline-block;background:#D4A843;color:#0A0A0A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Επίλεξε Πακέτο</a>
        <p style="color:#888888;margin-top:32px;font-size:0.875rem">LUMOS GYM Team</p>
      </div>
    `,
  })
}

export async function sendPaymentSuccessEmail(to: string, name: string, membershipName: string) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Η πληρωμή σου ολοκληρώθηκε! ✓',
    html: `
      <div style="background:#0A0A0A;padding:40px;font-family:sans-serif;color:#F5F5F5;max-width:600px;margin:0 auto">
        <h1 style="color:#D4A843;letter-spacing:0.1em">LUMOS GYM</h1>
        <h2 style="color:#F5F5F5">Η πληρωμή σου ολοκληρώθηκε!</h2>
        <p style="color:#888888">Γεια σου ${name}! Η συνδρομή σου <strong style="color:#D4A843">${membershipName}</strong> είναι πλέον ενεργή.</p>
        <p style="color:#888888">Τώρα μπορείς να κλείσεις τις σταθερές εβδομαδιαίες ώρες προπόνησής σου.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/booking" style="display:inline-block;background:#D4A843;color:#0A0A0A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Κλείσε τις Ώρες σου</a>
        <p style="color:#888888;margin-top:32px;font-size:0.875rem">LUMOS GYM Team</p>
      </div>
    `,
  })
}

export async function sendBookingConfirmationEmail(to: string, name: string, slots: string[]) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Οι ώρες σου κλείστηκαν! 📅',
    html: `
      <div style="background:#0A0A0A;padding:40px;font-family:sans-serif;color:#F5F5F5;max-width:600px;margin:0 auto">
        <h1 style="color:#D4A843;letter-spacing:0.1em">LUMOS GYM</h1>
        <h2 style="color:#F5F5F5">Οι ώρες σου κλείστηκαν!</h2>
        <p style="color:#888888">Γεια σου ${name}! Οι παρακάτω ώρες έχουν κατοχυρωθεί για σένα:</p>
        <div style="background:#1C1C1C;border-radius:8px;padding:16px;margin:16px 0">
          ${slots.map(s => `<p style="color:#D4A843;margin:4px 0">📅 ${s}</p>`).join('')}
        </div>
        <p style="color:#888888;font-size:0.875rem">Για αλλαγές, στείλε αίτημα από το dashboard σου.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display:inline-block;background:#D4A843;color:#0A0A0A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Το Dashboard μου</a>
        <p style="color:#888888;margin-top:32px;font-size:0.875rem">LUMOS GYM Team</p>
      </div>
    `,
  })
}

export async function sendRequestReceivedEmail(to: string, name: string, requestType: string) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Το αίτημά σου ελήφθη!',
    html: `
      <div style="background:#0A0A0A;padding:40px;font-family:sans-serif;color:#F5F5F5;max-width:600px;margin:0 auto">
        <h1 style="color:#D4A843;letter-spacing:0.1em">LUMOS GYM</h1>
        <h2 style="color:#F5F5F5">Το αίτημά σου ελήφθη!</h2>
        <p style="color:#888888">Γεια σου ${name}! Το αίτημα ${requestType === 'change' ? 'αλλαγής ώρας' : 'ακύρωσης ώρας'} σου ελήφθη και θα επεξεργαστεί σύντομα.</p>
        <p style="color:#888888">Θα σε ενημερώσουμε όταν εγκριθεί ή απορριφθεί.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/requests" style="display:inline-block;background:#D4A843;color:#0A0A0A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Τα Αιτήματά μου</a>
        <p style="color:#888888;margin-top:32px;font-size:0.875rem">LUMOS GYM Team</p>
      </div>
    `,
  })
}

export async function sendFailedPaymentEmail(to: string, name: string) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Πρόβλημα με την πληρωμή σου',
    html: `
      <div style="background:#0A0A0A;padding:40px;font-family:sans-serif;color:#F5F5F5;max-width:600px;margin:0 auto">
        <h1 style="color:#D4A843;letter-spacing:0.1em">LUMOS GYM</h1>
        <h2 style="color:#F5F5F5">Πρόβλημα με την πληρωμή</h2>
        <p style="color:#888888">Γεια σου ${name}! Δυστυχώς η πληρωμή σου απέτυχε.</p>
        <p style="color:#888888">Παρακαλούμε δοκίμασε ξανά ή επικοινώνησε μαζί μας.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/membership" style="display:inline-block;background:#D4A843;color:#0A0A0A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Δοκίμασε ξανά</a>
        <p style="color:#888888;margin-top:32px;font-size:0.875rem">LUMOS GYM Team</p>
      </div>
    `,
  })
}
