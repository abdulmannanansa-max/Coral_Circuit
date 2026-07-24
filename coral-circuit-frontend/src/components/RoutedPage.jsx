import SiteHeader from './SiteHeader.jsx'

export default function RoutedPage({ children }) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  )
}
