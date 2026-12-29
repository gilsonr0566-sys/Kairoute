// Trips saved oddly, as the app may find them on a device: the press-every-button run's odd and empty input, and the
// odd-saved check's trips as another version of the app, a damaged copy or another device may leave them (R-09, R-42).
// Each returns { trip, cities } as the app keeps them (wayside.trip2, wayside.cities).

// No place, no date, a sea day alone, very long and marked-up names, impossible times, no way of travel on most days,
// a kind of day the app doesn't know (R-42's odd group).
function oddTrip() {
  const long = 'A very long name that goes on and on '.repeat(8).trim();
  const days = [
    { id: 'o1', date: '2027-03-01', type: 'land', destination: '', hours: 9, startTime: '09:00' },
    { id: 'o2', date: '', type: 'land', destination: 'Lisbon', hours: 0, startTime: '09:00' },
    { id: 'o3', date: '2027-03-03', type: 'sea', destination: 'At sea' },
    { id: 'o4', date: '2027-03-04', type: 'port', destination: long, portArrive: '17:00', allAboard: '08:00' },
    { id: 'o5', date: '2027-03-05', type: 'land', destination: '<img src=x onerror=alert(1)> & "Zürich" 東京 مرحبا', hours: 24, startTime: '00:00' },
    { id: 'o6', date: '2027-03-05', type: 'leave', mode: 'train', time: '03:10', destination: 'Nowhereville-That-Does-Not-Exist' },
    { id: 'o7', date: '1999-12-31', type: 'arrival', mode: 'flight', time: '23:59', destination: 'Vienna' }
  ];
  return { trip: { id: 'press-odd', name: long, style: 'mix', active: 0, days, lodging: {}, journal: {}, prefs: {}, legModes: {} }, cities: {} };
}

// Days as another version of the app, a damaged copy or another device may keep them: an arriving day with no way of
// travel, a leaving day with one the app doesn't know, a day's hours and start not as the app writes them, a port day
// with no ship times, an empty slot, a day with no id or place, a kind of day the app doesn't know (with a ferry at
// 9:00 am: never planned as a day of sightseeing on a guess), a date and a sights list not as the app writes them, a
// start time with seconds, the day on screen past the last day, and no settings. The
// leaving day and the day of an unknown kind are in Barcelona, whose guide the app carries, so the planner is asked too.
function olderTrip() {
  const days = [
    { id: 'k1', date: '2027-06-14', type: 'arrival', destination: 'Vienna', time: '10:30' },
    { id: 'k2', date: '2027-06-15', type: 'land', destination: 'Vienna', startTime: '9', hours: 'eight' },
    { id: 'k3', date: '2027-06-16', type: 'departure', mode: 'boat', time: '18:00', destination: 'Barcelona' },
    { id: 'k4', date: '2027-06-17', type: 'port', destination: 'Kotor' },
    null,
    { date: '2027-06-18', type: 'sea' },
    { id: 'k7', date: '2027-06-19', type: 'ferry-day', mode: 'ferry', time: '09:00', destination: 'Barcelona' },
    { id: 'k8', date: 'June 20', type: 'land', destination: 'Barcelona', startTime: '10:30:00', selected: 'sagrada-familia' }
  ];
  return { trip: { id: 'older-saved', name: 'Saved by another version', active: 42, days, prefs: null }, cities: {} };
}

module.exports = { oddTrip, olderTrip };
