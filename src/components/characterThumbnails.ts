import { CharacterType } from '../types/game';
import barnabyThumb from '../assets/images/barnaby_bird_1797274477985.jpg';
import rufusThumb from '../assets/images/rufus_frog_1797274479404.jpg';
import griseldaThumb from '../assets/images/griselda_axolotl_1797274479257.jpg';
import petuniaThumb from '../assets/images/petunia_capybara_1797274479537.jpg';

export const CHARACTER_THUMBNAILS: Record<CharacterType, string> = {
  bird: barnabyThumb,
  frog: rufusThumb,
  axolotl: griseldaThumb,
  capybara: petuniaThumb
};
