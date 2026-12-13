import React, { useState } from 'react';
import Dropzone from 'react-dropzone';

import { DropContainer, UploadMessage } from './styles';

export default function Upload({ id, onUpload, label = 'Escolher imagem' }) {
    const [error, setError] = useState('');

    return (
        <>
            <Dropzone accept="image/jpeg,image/jpg,image/png,image/gif" multiple={false} maxFiles={1}
                onDropAccepted={(files) => {
                    setError('');
                    onUpload(files);
                }}
                onDropRejected={() => setError('Escolha um único arquivo de imagem em um formato compatível.')}>
                {({ getRootProps, getInputProps, isDragActive, isDragReject }) => (
                    <DropContainer
                        {...getRootProps({ role: 'button', 'aria-label': label, 'aria-describedby': error ? `${id}-upload-error` : undefined })}
                        isDragActive={isDragActive}
                        isDragReject={isDragReject}
                    >
                        <input {...getInputProps({ id, 'aria-label': label })} />
                        {isDragReject && <UploadMessage type="error">Arquivo não suportado</UploadMessage>}
                        {isDragActive && !isDragReject && <UploadMessage type="success">Solte o arquivo aqui</UploadMessage>}
                        {!isDragActive && <UploadMessage>{label}</UploadMessage>}
                    </DropContainer>
                )}
            </Dropzone>
            <div id={`${id}-upload-error`} role="status" className="legacy-field-error">{error}</div>
        </>
    );
}
