import { clockTime } from './format'

/** Visits shown when the backend is not running. */
export const MOCK_VISITS = [
  {
    id: 'visit_104',
    timestamp: clockTime(35),
    client_name: 'Patel Medical Agency',
    visit_summary: 'No new order; ₹42,500 overdue from last month; unhappy about two late deliveries.',
    discussed: [
      'Last two deliveries of ORS and glucose arrived 3 days late',
      'Considering a second distributor for OTC products',
      'Wants 12 expired Dettol bottles replaced before ordering again',
    ],
    promised: {
      order_items: null,
      payment_amount: 42500,
      payment_due_date: '2026-12-23',
    },
    next_steps: [
      { action: 'Arrange replacement of 12 expired Dettol bottles', due_date: '2026-12-21' },
      { action: 'Ask area manager to call Patel ji about deliveries', due_date: '2026-12-21' },
      { action: 'Collect overdue payment', due_date: '2026-12-23' },
    ],
    missing_info: ['Order quantity not mentioned', 'Name of the other distributor not mentioned'],
    risk_alert: 'May move OTC orders to another distributor after two late deliveries',
    sentiment: 'At-Risk',
    whatsapp_draft:
      'Namaste Patel ji, aaj aapne delivery ki jo problem batayi, uske liye maafi chahte hain. 12 Dettol bottles ka replacement kal arrange kar rahe hain, aur hamare area manager aapko call karenge. ₹42,500 ka payment 23 Dec ko collect kar lenge. Dhanyawad!',
  },
  {
    id: 'visit_103',
    timestamp: clockTime(110),
    client_name: 'Gupta General Store',
    visit_summary: 'Trial order of 10 cartons Parle-G; wants to see the new scheme before ordering more.',
    discussed: [
      'Biscuit sales steady, namkeen moving slowly',
      'Asked for details of the January trade scheme',
    ],
    promised: {
      order_items: '10 cartons Parle-G',
      payment_amount: null,
      payment_due_date: null,
    },
    next_steps: [
      { action: 'Send January trade scheme PDF', due_date: '2026-12-21' },
      { action: 'Deliver 10 cartons Parle-G', due_date: '2026-12-24' },
    ],
    missing_info: ['Payment amount not mentioned', 'Payment date not mentioned'],
    risk_alert: null,
    sentiment: 'Neutral',
    whatsapp_draft:
      'Namaste Gupta ji, aapka 10 cartons Parle-G ka order note kar liya hai, 24 Dec tak deliver ho jayega. January scheme ka PDF kal bhej dunga. Payment kab tak ho payega, bata dijiye. Dhanyawad!',
  },
  {
    id: 'visit_102',
    timestamp: clockTime(190),
    client_name: 'Sharma Kirana Store',
    visit_summary: 'Ordered 25 cartons Surf Excel and 15 cartons Vim; ₹28,000 payment on Tuesday.',
    discussed: [
      'Detergent demand up because of the wedding season',
      'Happy with the display rack installed last month',
      'Interested in stocking liquid detergent from January',
    ],
    promised: {
      order_items: '25 cartons Surf Excel, 15 cartons Vim',
      payment_amount: 28000,
      payment_due_date: '2026-12-22',
    },
    next_steps: [
      { action: 'Deliver Surf Excel and Vim order', due_date: '2026-12-21' },
      { action: 'Collect ₹28,000 payment', due_date: '2026-12-22' },
      { action: 'Carry liquid detergent samples on next visit', due_date: '2026-12-29' },
    ],
    missing_info: [],
    risk_alert: null,
    sentiment: 'Positive',
    whatsapp_draft:
      'Namaste Sharma ji, order ke liye dhanyawad! 25 cartons Surf Excel aur 15 cartons Vim kal deliver ho jayenge. ₹28,000 ka payment 22 Dec ko collect kar lenge. Agli visit par liquid detergent ke samples bhi le aaunga.',
  },
]

/** Result of the "Try a sample note" button, and of any recording in demo mode. */
export const SAMPLE_VISIT = {
  id: 'visit_101',
  timestamp: '10:15 AM',
  client_name: 'Verma Provision Store',
  visit_summary:
    'Ordered 40 cartons Maggi; ₹15,000 payment due Friday; competitor offering cheaper rate.',
  discussed: [
    'Competitor offering ₹5/box cheaper on noodles',
    'Current stock running low before weekend',
  ],
  promised: {
    order_items: '40 cartons Maggi',
    payment_amount: 15000,
    payment_due_date: '2026-12-25',
  },
  next_steps: [
    { action: 'Deliver 40 cartons Maggi', due_date: '2026-12-22' },
    { action: 'Collect pending payment', due_date: '2026-12-25' },
  ],
  missing_info: ['Next follow-up visit date not mentioned'],
  risk_alert: 'Competitor price undercut (₹5/box cheaper)',
  sentiment: 'At-Risk',
  whatsapp_draft:
    'Namaste Verma ji, aaj mil kar accha laga! Aapka 40 cartons Maggi ka order 22 Dec tak deliver ho jayega, aur ₹15,000 payment 25 Dec ko collect kar lenge. Dhanyawad!',
}
