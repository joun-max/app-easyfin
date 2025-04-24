import moment from 'moment-timezone';
import 'moment/locale/de';

moment.locale('de'); // Set German locale

// Optional: Set default timezone to Germany (CET/CEST)
moment.tz.setDefault('Europe/Berlin');

export default moment;
