(globalThis.CCNA.Q = globalThis.CCNA.Q || {})['acl-standard'] = [
{ id: 'acl-standard-01', type: 'single', stem: 'Which value in a packet does a standard IPv4 ACL evaluate?', options: [
  { t: 'Source IP address', ok: true, why: 'זה הדבר היחיד ש-ACL סטנדרטית בודקת, ולכן המיקום שלה ברשת כל כך חשוב.' },
  { t: 'Destination IP address', ok: false, why: 'בדיקת יעד דורשת ACL מורחבת.' },
  { t: 'Source and destination IP addresses', ok: false, why: 'שילוב של מקור ויעד אפשרי רק ב-ACL מורחבת.' },
  { t: 'Destination TCP or UDP port', ok: false, why: 'סינון לפי פורט קיים רק ב-ACL מורחבת.' }] },

{ id: 'acl-standard-02', type: 'multi', stem: 'Which two numbers can identify a standard numbered IPv4 ACL? (Choose two.)', options: [
  { t: '75', ok: true, why: 'בתוך הטווח המקורי, 1 עד 99.' },
  { t: '1450', ok: true, why: 'בתוך הטווח המורחב של הסטנדרטיות, 1300 עד 1999.' },
  { t: '100', ok: false, why: 'כאן מתחיל הטווח של ACL מורחבת, 100 עד 199. הסטנדרטיות נגמרות ב-99.' },
  { t: '199', ok: false, why: 'המספר האחרון בטווח הראשון של ACL מורחבת.' },
  { t: '2100', ok: false, why: 'שייך לטווח השני של ACL מורחבת, 2000 עד 2699.' }] },

{ id: 'acl-standard-03', type: 'single', stem: 'An engineer must match all sources from 10.20.8.0 through 10.20.11.255, and no others, with a single entry. Which command meets the requirement?', options: [
  { t: '`access-list 20 permit 10.20.8.0 0.0.3.255`', ok: true, why: 'ארבע רשתות (8 עד 11) הן חזקה של 2, ו-8 מתחלק ב-4. לכן ה-wildcard באוקטט השלישי הוא 4 פחות 1.' },
  { t: '`access-list 20 permit 10.20.8.0 0.0.4.255`', ok: false, why: 'המספר 4 מתעלם רק מסיבית אחת באוקטט השלישי. ההתאמה תהיה לרשתות 8 ו-12 בלבד.' },
  { t: '`access-list 20 permit 10.20.8.0 0.0.7.255`', ok: false, why: 'רחב מדי: מתאים לרשתות 8 עד 15.' },
  { t: '`access-list 20 permit 10.20.8.0 255.255.252.0`', ok: false, why: 'זו מסכת רשת, לא wildcard. הנתב יקרא אותה הפוך.' }] },

{ id: 'acl-standard-04', type: 'single', stem: 'Refer to the exhibit. ACL 15 is applied outbound on the interface that leads to a server. What happens to a packet sent to the server from 10.30.40.9?', exhibit: 'Standard IP access list 15\n    10 permit 10.30.0.0, wildcard bits 0.0.255.255\n    20 deny   10.30.40.0, wildcard bits 0.0.0.255\n    30 permit any', options: [
  { t: 'It is forwarded because it matches entry 10.', ok: true, why: '`10.30.40.9` נמצאת בתוך `10.30.0.0/16`. שורה 10 תופסת אותה, והבדיקה נעצרת.' },
  { t: 'It is dropped because entry 20 is a more specific match.', ok: false, why: 'ACL לא מחפשת התאמה מדויקת יותר. זה כלל של טבלת ניתוב. כאן קובע הסדר, ושורה 20 לא נבדקת.' },
  { t: 'It is forwarded because it matches entry 30.', ok: false, why: 'החבילה אכן עוברת, אבל לא בגלל שורה 30. הנתב עצר כבר בשורה 10.' },
  { t: 'It is dropped by the implicit deny.', ok: false, why: 'ה-implicit deny חל רק על חבילה שלא התאימה לשום שורה.' }] },

{ id: 'acl-standard-05', type: 'single', stem: 'Refer to the exhibit. The goal was to block only 10.5.5.0/24 from reaching the printers, but users in 10.5.6.0/24 also lost access. What is the cause?', exhibit: 'ip access-list standard NO-PRINT\n deny   10.5.5.0 0.0.0.255\n!\ninterface GigabitEthernet0/2\n description Printers\n ip access-group NO-PRINT out', options: [
  { t: 'The list has no permit entry, so the implicit deny drops all other sources.', ok: true, why: 'ברשימה יש רק `deny`, ואחריה `deny any` סמוי. התיקון: להוסיף `permit any`.' },
  { t: 'The wildcard mask also matches 10.5.6.0/24.', ok: false, why: '`0.0.0.255` דורש ששלושת האוקטטים הראשונים יהיו זהים, ולכן 10.5.6 לא מתאים.' },
  { t: 'A standard ACL must be applied inbound.', ok: false, why: 'מותר להחיל בשני הכיוונים. כאן `out` לכיוון המדפסות הוא הבחירה הנכונה.' },
  { t: 'A named ACL drops all traffic until a remark is configured.', ok: false, why: '`remark` היא הערה בלבד ולא משפיעה על הסינון.' }] },

{ id: 'acl-standard-06', type: 'single', stem: 'Routers are connected in the order R1 - R2 - R3. Hosts in 10.1.1.0/24 are on R1 G0/1. They must not reach 10.9.9.0/24 on R3 G0/2, but they must reach every other network. Where should a standard ACL be applied?', options: [
  { t: 'Outbound on R3 G0/2', ok: true, why: 'זה הממשק הקרוב ביותר ליעד. רק תעבורה אל `10.9.9.0/24` יוצאת ממנו, ולכן שום יעד אחר לא נפגע.' },
  { t: 'Inbound on R1 G0/1', ok: false, why: 'זה יחסום את הרשת מכל היעדים, כי ACL סטנדרטית לא בודקת לאן החבילה הולכת.' },
  { t: 'Outbound on R1 toward R2', ok: false, why: 'זה יחסום גם את כל שאר הרשתות שמאחורי R2 ו-R3.' },
  { t: 'Inbound on R3 G0/2', ok: false, why: 'בכיוון הזה נבדקות חבילות שמגיעות מרשת היעד, והמקור שלהן הוא 10.9.9.x. הבקשות עצמן לא ייבדקו.' }] },

{ id: 'acl-standard-07', type: 'single', stem: 'Refer to the exhibit. The commands are entered in this order. Which ACLs filter traffic on the interface?', exhibit: 'R1(config)# interface g0/0\nR1(config-if)# ip access-group 10 in\nR1(config-if)# ip access-group 20 in\nR1(config-if)# ip access-group 30 out', options: [
  { t: 'ACL 20 inbound and ACL 30 outbound', ok: true, why: 'מותרת ACL אחת לכל כיוון. ACL 20 החליפה את ACL 10, ו-ACL 30 פועלת בכיוון השני.' },
  { t: 'ACL 10 inbound and ACL 30 outbound', ok: false, why: 'הפקודה האחרונה באותו כיוון היא שנשארת, לא הראשונה.' },
  { t: 'ACLs 10 and 20 inbound, and ACL 30 outbound', ok: false, why: 'אי אפשר להחיל שתי רשימות באותו כיוון על אותו ממשק.' },
  { t: 'ACL 30 only', ok: false, why: 'כיוון היציאה לא מבטל את ההגדרה של כיוון הכניסה.' }] },

{ id: 'acl-standard-08', type: 'single', stem: 'Refer to the exhibit. Traffic from 10.7.7.0/24 is still forwarded out of G0/1. What is the cause?', exhibit: 'R1# show running-config\n! output omitted\ninterface GigabitEthernet0/1\n ip address 10.8.8.1 255.255.255.0\n ip access-group BLOCK_LAB out\n!\nip access-list standard BLOCK-LAB\n deny   10.7.7.0 0.0.0.255\n permit any', options: [
  { t: 'The interface refers to an ACL that does not exist.', ok: true, why: 'הרשימה נקראת `BLOCK-LAB` והממשק מצביע על `BLOCK_LAB`. ממשק שמצביע על רשימה שלא קיימת מעביר הכול.' },
  { t: 'The permit any entry overrides the deny entry.', ok: false, why: 'שורת ה-`deny` נמצאת קודם, ולכן היא הייתה קובעת אילו הרשימה הייתה מוחלת.' },
  { t: 'The wildcard mask should be 255.255.255.0.', ok: false, why: '`0.0.0.255` הוא ה-wildcard הנכון לרשת ⁦/24⁩.' },
  { t: 'Named ACLs can be applied only inbound.', ok: false, why: 'רשימה בשם אפשר להחיל בשני הכיוונים, בדיוק כמו ממוספרת.' }] },

{ id: 'acl-standard-09', type: 'match', stem: 'Match each command to its purpose.', why: 'יצירה: `ip access-list`. החלה על ממשק: `ip access-group`. החלה על VTY: `access-class`. המיקום נבדק ב-`show ip interface`, והמונים ב-`show ip access-lists`.', pairs: [
  { l: '`ip access-list standard HR`', r: 'Create or edit a named ACL' },
  { l: '`ip access-group HR out`', r: 'Apply an ACL to an interface' },
  { l: '`access-class 5 in`', r: 'Limit who can open a VTY session' },
  { l: '`show ip interface g0/1`', r: 'See which ACL is applied, and in which direction' },
  { l: '`show ip access-lists`', r: 'See the entries and their match counters' }] },

{ id: 'acl-standard-10', type: 'multi', stem: 'Which two commands match only the host 10.1.1.5? (Choose two.)', options: [
  { t: '`access-list 7 permit host 10.1.1.5`', ok: true, why: 'המילה `host` היא קיצור ל-wildcard של `0.0.0.0`.' },
  { t: '`access-list 7 permit 10.1.1.5 0.0.0.0`', ok: true, why: 'כל הסיביות חייבות להתאים, ולכן זו כתובת אחת בדיוק.' },
  { t: '`access-list 7 permit 10.1.1.5 255.255.255.255`', ok: false, why: 'ב-wildcard כזה שום סיבית לא נבדקת, ולכן השורה מתאימה לכל כתובת, כמו `any`.' },
  { t: '`access-list 7 permit 10.1.1.0 0.0.0.5`', ok: false, why: 'ה-wildcard הזה מתעלם משתי סיביות, ומתאים לכתובות שמסתיימות ב-0, 1, 4 ו-5.' }] },

{ id: 'acl-standard-11', type: 'single', stem: 'Refer to the exhibit. Host 10.4.4.8 must now be permitted. The rest of the list must stay in place. Which action meets the requirement?', exhibit: 'Standard IP access list 30\n    10 deny   10.4.4.0, wildcard bits 0.0.0.255\n    20 permit any', options: [
  { t: 'Enter `ip access-list standard 30`, then `5 permit host 10.4.4.8`', ok: true, why: 'שורה 5 נבדקת לפני שורה 10. כך עורכים גם רשימה ממוספרת בלי למחוק אותה.' },
  { t: 'Enter `ip access-list standard 30`, then `15 permit host 10.4.4.8`', ok: false, why: 'שורה 15 באה אחרי ה-`deny` בשורה 10, שכבר תפסה את המחשב.' },
  { t: 'Enter `access-list 30 permit host 10.4.4.8`', ok: false, why: 'הפקודה הזו מוסיפה לסוף הרשימה, אחרי ה-`deny`, ולכן לא תעזור.' },
  { t: 'Enter `no access-list 30 deny 10.4.4.0 0.0.0.255`, then add both entries again', ok: false, why: 'ב-global config הפקודה הזו מוחקת את כל רשימה 30, לא רק את השורה.' }] },

{ id: 'acl-standard-12', type: 'single', stem: 'Refer to the exhibit. R1 G0/0 connects to 10.2.2.0/24, and G0/1 leads to the server 10.8.8.8. No other ACL is applied. What happens when host 10.2.2.5 pings the server?', exhibit: 'access-list 40 deny   10.2.2.0 0.0.0.255\naccess-list 40 permit any\n!\ninterface GigabitEthernet0/1\n ip access-group 40 in', options: [
  { t: 'The ping succeeds, because the ACL evaluates only the replies.', ok: true, why: 'הבקשה יוצאת מ-G0/1 ולא נבדקת. התשובה נכנסת ב-G0/1 עם מקור `10.8.8.8`, ועוברת ב-`permit any`.' },
  { t: 'The ping fails, because the request is dropped as it leaves G0/1.', ok: false, why: 'הרשימה מוחלת בכיוון `in`. חבילות שיוצאות מהממשק לא נבדקות מולה.' },
  { t: 'The ping fails, because the reply matches the deny entry.', ok: false, why: 'המקור של התשובה הוא השרת, `10.8.8.8`. הכתובת `10.2.2.5` היא היעד, ו-ACL סטנדרטית לא בודקת יעד.' },
  { t: 'The ping fails, because of the implicit deny.', ok: false, why: '`permit any` תופסת כל חבילה שהגיעה עד אליה, ולכן ה-implicit deny לא מופעל.' }] },
];
