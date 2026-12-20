// Expected texts for the Gregorian formatter. Every sample is a local date/time or a text without a
// time zone, so the expected values are the same on every machine and in every time zone.
// samples[i] formatted with formats[j] must give expected[i][j].
export const samples = [
    new Date(2026, 11, 1, 14, 30, 5, 123),
    new Date(2026, 0, 5, 0, 7, 9),
    new Date(2026, 5, 30, 12, 0, 0),
    new Date(2026, 5, 30, 23, 59, 59),
    '2026-12-01',
    '2026-12-01 09:05',
    '2026-12-01T09:05:07',
    '2026-02-28T23:15:00',
]

export const formats = [
    'YYYY-MM-DD HH:mm',
    'DD MMM YYYY',
    'dddd, D MMMM YY',
    'hh:mm A',
    'h:m:s a',
    'YYYY/M/D HH:mm:ss.SSS',
    'DD [of] MMMM [at] HH:mm',
]

export const expected = [
    [
        '2026-12-01 14:30',
        '01 Dec 2026',
        'Tuesday, 1 December 26',
        '02:30 PM',
        '2:30:5 pm',
        '2026/12/1 14:30:05.123',
        '01 of December at 14:30',
    ],
    [
        '2026-01-05 00:07',
        '05 Jan 2026',
        'Monday, 5 January 26',
        '12:07 AM',
        '12:7:9 am',
        '2026/1/5 00:07:09.000',
        '05 of January at 00:07',
    ],
    [
        '2026-06-30 12:00',
        '30 Jun 2026',
        'Tuesday, 30 June 26',
        '12:00 PM',
        '12:0:0 pm',
        '2026/6/30 12:00:00.000',
        '30 of June at 12:00',
    ],
    [
        '2026-06-30 23:59',
        '30 Jun 2026',
        'Tuesday, 30 June 26',
        '11:59 PM',
        '11:59:59 pm',
        '2026/6/30 23:59:59.000',
        '30 of June at 23:59',
    ],
    [
        '2026-12-01 00:00',
        '01 Dec 2026',
        'Tuesday, 1 December 26',
        '12:00 AM',
        '12:0:0 am',
        '2026/12/1 00:00:00.000',
        '01 of December at 00:00',
    ],
    [
        '2026-12-01 09:05',
        '01 Dec 2026',
        'Tuesday, 1 December 26',
        '09:05 AM',
        '9:5:0 am',
        '2026/12/1 09:05:00.000',
        '01 of December at 09:05',
    ],
    [
        '2026-12-01 09:05',
        '01 Dec 2026',
        'Tuesday, 1 December 26',
        '09:05 AM',
        '9:5:7 am',
        '2026/12/1 09:05:07.000',
        '01 of December at 09:05',
    ],
    [
        '2026-02-28 23:15',
        '28 Feb 2026',
        'Saturday, 28 February 26',
        '11:15 PM',
        '11:15:0 pm',
        '2026/2/28 23:15:00.000',
        '28 of February at 23:15',
    ],
]
