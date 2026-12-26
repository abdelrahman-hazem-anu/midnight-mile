// The words and addresses the shared pages (bag, checkout, account) need from this shop.
import config from '../../../shop.config.js';

export default {
  id: config.id, name: config.name, prefix: config.orderPrefix,
  shop: '/shoes', shopLabel: 'See the shoes', path: slug => '/shoes/' + slug,
  kind: (colour, size) => `${colour}, size ${size}`,
  bag: 'Your bag', bagEmpty: 'Your bag is empty', bagEmptyMore: 'Shoes you add wait here, even after you close the page.',
  thanks: 'Thank you. We are on it.',
  signTitle: 'Welcome back', signMore: 'See where your orders are, and find the pairs you saved.',
  joinTitle: 'Make an account', joinMore: 'Your address is filled in at the checkout, and your orders and saved pairs stay in one place.',
  trackTitle: 'Where are my shoes?',
};
