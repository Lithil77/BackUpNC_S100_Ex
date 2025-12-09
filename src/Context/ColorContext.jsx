import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeProvider as StyledThemeProvider } from 'styled-components';
import { properties } from '../Utils/propertiesConfig';
import PropTypes from 'prop-types'; // <-- Import PropTypes

const ColorContext = createContext();

export const ColorProvider = ({ children }) => {
    const [backgroundColor, setBackgroundColor] = useState(localStorage.getItem('backgroundColor') || '#1E3A8A');
    const [textColor, setTextColor] = useState(localStorage.getItem('textColor') || '#ffffff');
    const [borderColor, setBorderColor] = useState(localStorage.getItem('borderColor') || '#C7D5FF');
    const [typoColor, setTypoColor] = useState(localStorage.getItem('typoColor') || '#000000');
    const [cardbodyColor, setCardbodyColor] = useState(localStorage.getItem('cardbodyColor') || '#ffffff');
    const [fontFamily, setFontFamily] = useState(localStorage.getItem('fontFamily') || "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen','Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue' sans-serif");

    const [fillColor, setFillColor] = useState(localStorage.getItem('fillColor') || '#64d2ed');
    const [strokeColor, setStrokeColor] = useState(localStorage.getItem('strokeColor') || '#3c36eb');
    const [circleColor, setCircleColor] = useState(localStorage.getItem('circleColor') || '#c1c983');

    useEffect(() => {
        if (properties.length !== 0) {
            setBackgroundColor(properties[0].backgroundColor)
            setTextColor(properties[0].textColor)
            setBorderColor(properties[0].borderColor)
            setTypoColor(properties[0].TypographicColor)
            setCardbodyColor(properties[0].CardColor)
            setFontFamily(properties[0].FontFamily)
            setFillColor(properties[0].fillColor)
            setStrokeColor(properties[0].strokeColor)
            setCircleColor(properties[0].circleColor)
        }
    }, []);

    const theme = {
        backgroundColor,
        textColor,
        borderColor,
        typoColor,
        cardbodyColor,
        fontFamily
    };

    return (
        <ColorContext.Provider
            value={{
                backgroundColor,
                textColor,
                borderColor,
                typoColor,
                cardbodyColor,
                fontFamily,
                fillColor,
                strokeColor,
                circleColor,
            }}
        >
            <StyledThemeProvider theme={theme}>{children}</StyledThemeProvider>
        </ColorContext.Provider>
    );
};

ColorProvider.propTypes = {
    children: PropTypes.node.isRequired, 
};

export const useColor = () => {
    return useContext(ColorContext);
};
