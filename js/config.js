/* Slimzy – koppeling met Supabase (accounts en opslag).
   Vul hier de gegevens van je Supabase-project in (Project Settings > API):
   - supabaseUrl: de "Project URL", bijvoorbeeld https://abcdefgh.supabase.co
   - supabaseKey: de "anon public" sleutel (deze mag openbaar in de app staan; de database-regels beschermen de gegevens)
   Laat je ze leeg, dan werkt Slimzy zoals eerst: alles alleen op dit apparaat, zonder e-mailaccount. */
window.SLIMZY_CONFIG = {
  supabaseUrl: '',
  supabaseKey: '',
  trialDays: 14,
  /* klasmodus: juf of meester geeft les, leerlingen doen mee met een QR-code. Zet op false om hem overal uit te zetten. */
  klas: true,
  /* het openbare adres van Slimzy: hier wijst de QR-code van de klas naartoe */
  publicUrl: 'https://djangostoutenburg.github.io/Schooly/',
  price: '4,99'
};
