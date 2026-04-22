import { Router } from 'express'

const router = Router()

const INITIAL_LOCATIONS = [
  {
    id: 'loc_entrance_main',
    name: 'Main Entrance',
    type: 'check_in',
    description: 'Standard check-in for all attendees.'
  },
  {
    id: 'loc_owner_enclosure',
    name: "Owner's Enclosure",
    type: 'gated_access',
    requiredRoles: ['owner', 'admin'],
    description: 'Exclusive access for verified owners.'
  },
  {
    id: 'loc_secretary',
    name: "Secretary's Office",
    type: 'swinger_pickup',
    requiredRoles: ['owner'],
    description: 'Pick up your physical swinger and register it.'
  },
  {
    id: 'loc_bar_redeem',
    name: "Owner's Bar",
    type: 'swinger_redeem',
    tokenValue: 15,
    description: 'Redeem your swinger stub for 15 tokens.'
  },
  {
    id: 'loc_vendor_drinks',
    name: 'Trackside Drinks Kiosk',
    type: 'vendor_payment',
    tokenValue: 5,
    description: 'Purchase a drink for 5 tokens.'
  },
  {
    id: 'loc_staff_credit_station',
    name: 'Staff Promo Station',
    type: 'staff_credit',
    tokenValue: 10,
    description: 'Scan to receive 10 promotional tokens.'
  }
];

router.get('/', (req, res) => {
  res.json(INITIAL_LOCATIONS)
  return
})

export default router