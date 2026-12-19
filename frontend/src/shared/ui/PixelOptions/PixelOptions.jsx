import edge from './sprites/fragments-edge.png';
import side from './sprites/fragments-side.png';
import './PixelOptions.css';

const sprites = {
    '--fragment-edge': `url("${edge}")`,
    '--fragment-side': `url("${side}")`,
};

export function PixelOptions({ options, animated, highlightCurrent = false }) {
    return (
        <div
            className="pixel-options"
            style={sprites}
            data-animated={animated}
            data-highlight-current={highlightCurrent}
        >
            <div className="pixel-options__content">
                {options.map(
                    ({ id, as: Option = 'button', label, ...props }) => (
                        <Option
                            key={id}
                            type={Option === 'button' ? 'button' : undefined}
                            {...props}
                        >
                            <span className="pixel-options__label">
                                {label}
                            </span>
                        </Option>
                    ),
                )}
            </div>
            <span className="pixel-options__fragments" aria-hidden="true" />
        </div>
    );
}
