import { Icon } from '../../components/Icon.jsx';

const COIN = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v10M9 9.5c0-1 1.3-2 3-2s3 .8 3 2-1.3 1.6-3 2-3 1-3 2 1.3 2 3 2 3-1 3-2';
export const CoinIcon = () => <Icon path={COIN} className="ic coin" />;
