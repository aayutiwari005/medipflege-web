import { MainHeader } from './MainHeader';
import { StorefrontFooter } from './StorefrontFooter';
import { WhatsAppButton } from './WhatsAppButton';

export function StorefrontHeader() {
  return (
    <>
      <MainHeader />
      <WhatsAppButton />
    </>
  );
}

export { StorefrontFooter };
