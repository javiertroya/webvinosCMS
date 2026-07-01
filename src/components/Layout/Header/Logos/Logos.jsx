import LOGOS from '../../../../mocks/logos'
import LogoContainer from './LogoContainer';

const Logos = () => {

    // .............................
    const alignments = ['justify-start', 'justify-center', 'justify-end']

    const renderLogoContainer = (value, index) => {
        return <LogoContainer
            key={value.id}
            logos={value.logos}
            className={alignments[index] ?? 'justify-start'}
        />
    }

    // .............................
    return (
        <div className="bg-linear-to-r from-brand-light to-white py-3">
            <div className="
                grid grid-cols-3 items-center
                px-page min-h-14 lg:min-h-18
                text-black
            ">
                {
                    LOGOS.map(renderLogoContainer)
                }
            </div>
        </div>
    );
}

export default Logos;
