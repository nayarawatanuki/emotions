import React, { Component } from 'react';

import Dropzone from 'react-dropzone';

import { DropContainer, UploadMessage } from './styles';

export default class Upload extends Component {
    state = { error: '' };

    renderDragMessage = (isDragActive, isDragReject) => {
        if(!isDragActive) {
            return <UploadMessage>Arraste o arquivo aqui</UploadMessage>
        }

        if(isDragReject) {
            return <UploadMessage type="error">Arquivo não suportado</UploadMessage>
        }

        return <UploadMessage type="success">Solte o arquivo aqui</UploadMessage>
    };
    
    render() {
        const { id, onUpload, label = 'Escolher imagem' } = this.props;

        const { error } = this.state;
        const errorId = `${id}-upload-error`;

        return (
            <>
                <Dropzone accept="image/*" multiple={false} maxFiles={1}
                    onDropAccepted={(files) => {
                        this.setState({ error: '' });
                        onUpload(files);
                    }}
                    onDropRejected={() => this.setState({ error: 'Escolha um único arquivo de imagem compatível.' })}>
                    {({ getRootProps, getInputProps, isDragActive, isDragReject }) => (
                        <DropContainer
                            {...getRootProps({
                                role: 'button',
                                'aria-label': `Arraste o arquivo aqui ou ${label.toLowerCase()}`,
                                'aria-describedby': error ? errorId : undefined
                            })}
                            isDragActive={isDragActive}
                            isDragReject={isDragReject}
                        >
                            <input {...getInputProps({ id, 'aria-label': label })} />
                            {this.renderDragMessage(isDragActive, isDragReject)}
                        </DropContainer>
                    )}
                </Dropzone>
                <span id={errorId} className="sr-only" role="status">{error}</span>
            </>
        );
    }
}
