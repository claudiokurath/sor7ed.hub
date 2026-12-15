import { websiteSiteUrl } from '@/lib/siteUrl'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { S7Page, S7Cover, S7Text, S7ActionCard } from '@/components/page/ContentPage'
import { createSessionClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe'

export const metadata = {
  title: 'Plus membership — PLANET SOR7ED',
  description: 'Review SOR7ED Plus membership and subscription details.',
}

export default async function UpgradePage() {
  const sessionClient = await createSessionClient()
  const {
    data: { user: authUser },
  } = await sessionClient.auth.getUser()

  // Server Action to handle the subscription redirection
  async function handleSubscribe() {
    'use server'

    const session = await createSessionClient()
    const {
      data: { user: currentUser },
    } = await session.auth.getUser()

    if (!currentUser) {
      redirect('/signup')
    }

    const site = websiteSiteUrl()
    const priceId = process.env.STRIPE_PRICE_ID_PLUS_MONTHLY

    if (!priceId) {
      console.error('STRIPE_PRICE_ID_PLUS_MONTHLY is missing in environment variables.')
      redirect('/dashboard?error=checkout-failed')
    }

    try {
      const checkoutSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        client_reference_id: currentUser.id,
        customer_email: currentUser.email || undefined,
        success_url: `${site}/dashboard?upgraded=true`,
        cancel_url: `${site}/r/upgrade-cancelled`,
      })

      if (!checkoutSession.url) {
        throw new Error('Failed to retrieve checkout session URL.')
      }

      redirect(checkoutSession.url)
    } catch (err) {
      // Next.js redirect() throws a special error — rethrow it.
      if (
        err &&
        typeof err === 'object' &&
        'digest' in err &&
        typeof (err as { digest?: unknown }).digest === 'string' &&
        String((err as { digest: string }).digest).startsWith('NEXT_REDIRECT')
      ) {
        throw err
      }
      console.error('[Stripe Upgrade Checkout Error]', err)
      redirect('/dashboard?error=checkout-failed')
    }
  }

  const disclaimer = `Planet Sorted provides educational information, templates, and practical tools. It is not medical, clinical, legal, or financial advice, and not a substitute for professional support. It is not a crisis service. If you are in immediate danger in the UK, call 999. If you are at risk of harming yourself, text SHOUT to 85258.`

  // State 1: No active session
  if (!authUser) {
    return (
      <S7Page>
        <S7Cover title="Sign in to review Plus" eyebrow="SOR7ED Plus" lede="Sign in with your email to continue. No password needed." />
        <S7Text><p className="s7g-fine">{disclaimer}</p></S7Text>
        <S7ActionCard tag="SOR7ED Plus" heading="Sign in first" note={<Link href="/membership" className="s7g-btn-quiet">Back to membership</Link>}>
          <Link href="/signup?next=%2Fr%2Fupgrade" className="s7g-btn">Sign in or create a free account</Link>
        </S7ActionCard>
      </S7Page>
    )
  }

  // State 2: Active session
  return (
    <S7Page>
      <S7Cover title="PLANET SOR7ED Plus" eyebrow="Membership" lede="£5.99 per month" />
      <S7Text>
        <h2>Before you <span className="s7g-hl">subscribe</span></h2>
        <p>Core tools, guidebook content and your saved library are available without a paid membership.</p>
        <p>Continue to checkout to review the subscription price and terms before confirming payment.</p>
        <p><Link href="/contact">Ask a membership question</Link></p>
      </S7Text>
      <S7Text>
        <p>For membership or billing questions, contact <a href="mailto:hello@planetsorted.com">hello@planetsorted.com</a>.</p>
        <p className="s7g-fine">{disclaimer}</p>
      </S7Text>
      <S7ActionCard tag="Plus" heading="£5.99 per month" note={<Link href="/membership" className="s7g-btn-quiet">Back to membership</Link>}>
        <form action={handleSubscribe}>
          <button type="submit" className="s7g-btn">Continue to secure checkout</button>
        </form>
      </S7ActionCard>
    </S7Page>
  )
}
