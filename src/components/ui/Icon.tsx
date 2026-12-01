type IconProps = {
  //URL de un .svg importado de assets/icons (ej. import dashboardIcon from '../../assets/icons/dashboard.svg')
  src: string;
  className?: string;
};

//Pinta un icono de un solo color usando el SVG como mascara (mask-image) sobre un fondo currentColor:
//el archivo se usa tal cual sale de Figma y el color lo decide el CSS (ej. azul cuando el link esta activo).
//Es decorativo (aria-hidden): el texto que lo acompana es el que se lee
const Icon = ({ src, className }: IconProps) => {
  return (
    <span
      className={['icon', className].filter(Boolean).join(' ')}
      style={{ maskImage: `url("${src}")` }}
      aria-hidden="true"
    />
  );
};

export default Icon;
