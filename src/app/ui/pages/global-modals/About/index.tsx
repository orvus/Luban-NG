import React from 'react';

import settings from '../../../../config/settings';
import i18n from '../../../../lib/i18n';
import Anchor from '../../../components/Anchor';
import styles from './styles.styl';

const repository = 'https://github.com/orvus/Luban-NG';
const revision = process.env.LUBAN_NG_REVISION;

export default function About() {
    return (
        <div className={styles.about}>
            <div className={styles.heading}>
                <strong>Luban NG</strong>
                <span>{`v${settings.version}`}</span>
                {revision && <code>{revision}</code>}
            </div>
            <p>{i18n._('key-App/About-Credits')}</p>
            <div className={styles.source}>
                <Anchor className="link-text" href={repository} target="_blank" rel="noopener noreferrer">
                    {repository}
                </Anchor>
                <span>AGPL-3.0-or-later</span>
            </div>
            <p className={styles.status}>{i18n._('key-App/About-Updates')}</p>
        </div>
    );
}
