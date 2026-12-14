import { Button } from '../../ui/Button'
import { AVATAR_COLORS, AVATAR_FACES } from '../../world/catalog'
import { COMPANY_NAME } from '../../world/company'
import { useWorld } from '../../world/store'
import { monthsAgo } from '../../world/tenure'
import styles from './WelcomePage.module.css'

// Placeholder: the Onboarding work order replaces this page.
export function WelcomePage() {
  const setProfile = useWorld((s) => s.setProfile)
  const useSample = () =>
    setProfile({
      name: 'Alex Rivera',
      avatar: { face: AVATAR_FACES[1], color: AVATAR_COLORS[2] },
      cityId: 'lisbon',
      task: 'Getting to know the square',
      hobbies: ['coffee', 'hiking'],
      joined: monthsAgo(3),
      zone: 'desks',
    })
  return (
    <main className={styles.page}>
      <h1>Welcome to the Agora</h1>
      <p>The {COMPANY_NAME} square, where you can see who is working beside you right now.</p>
      <Button onClick={useSample}>Continue with a sample profile</Button>
    </main>
  )
}
