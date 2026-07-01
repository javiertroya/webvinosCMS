import Top from './Top/Top'
import Logos from './Logos/Logos'
import Navigator from './Navigator/Navigator'

// ............................................................
import INFO from '../../../mocks/info'
import { useRef } from 'react'
import useElementOnScreen from '../../../hooks/useElementOnScreen'
import useNavigationMenu from '../../../hooks/useNavigationMenu'

// ............................................................
const Header = () => {

	// .............................
	const logosRef = useRef()
	const isVisible = useElementOnScreen({ threshold: 0.1 }, logosRef)
	const menu = useNavigationMenu()

	// .............................
	return (
		<>
            <Top info={INFO} />
			<div ref={logosRef}>
				<Logos />
			</div>
			<Navigator menu={menu} showLogo={!isVisible}/>
        </>
	);
}

export default Header
