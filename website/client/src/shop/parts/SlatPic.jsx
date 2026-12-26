// A card's photo. Pointing at it opens the slats on a second photo, like a turning advertising board.
import { sized } from '../find.js';

export default function SlatPic({ front, back, alt, slats = 9, sizes, eager, carries }) {
  return (
    <span className="slat-pic" style={{ '--n': slats }}>
      <img className="slat-front" {...sized(front, sizes)} alt={alt} width="960" height="720" loading={eager ? 'eager' : 'lazy'} data-carries={carries ? '' : undefined} style={carries ? { viewTransitionName: 'shoe' } : undefined} />
      {back && <img className="slat-back" {...sized(back, sizes)} alt="" aria-hidden="true" width="960" height="720" loading="lazy" />}
    </span>
  );
}
