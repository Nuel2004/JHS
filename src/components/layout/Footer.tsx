import { Link } from 'react-router-dom';
import { COFRADIA } from '@/config/cofradia';

const linkClass = "font-serif text-[10px] tracking-[0.15em] uppercase text-primary/60 hover:text-secondary transition-colors no-underline";

export function Footer() {
    return (
        <footer className="bg-background border-t border-secondary/15 px-6 md:px-12 py-10 flex flex-col md:flex-row justify-between items-center gap-6 flex-wrap">
            <div>
                <p className="font-display text-primary text-base">{COFRADIA.nombre}</p>
                <p className="font-serif text-[10px] tracking-[0.2em] text-primary/60 mt-1">
                    {COFRADIA.tipo} de {COFRADIA.localidad} · {COFRADIA.provincia}
                </p>
            </div>
            <div className="flex gap-8 flex-wrap justify-center">
                <a href="/#historia" className={linkClass}>Historia</a>
                <Link to="/noticias" className={linkClass}>Noticias</Link>
                <a href="/#tienda" className={linkClass}>Tienda</a>
                <Link to="/contacto" className={linkClass}>Contacto</Link>
                <Link to="/privacidad" className={linkClass}>Privacidad</Link>
                <Link to="/cookies" className={linkClass}>Cookies</Link>
                <Link to="/aviso-legal" className={linkClass}>Aviso legal</Link>
            </div>
            <p className="font-body text-[0.8rem] text-primary/40">
                © {new Date().getFullYear()} {COFRADIA.nombre} · {COFRADIA.localidad}
            </p>
        </footer>
    );
}
