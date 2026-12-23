import { Texture } from '../../../../src/textures/Texture.js';

import { EventDispatcher } from '../../../../src/core/EventDispatcher.js';

export default QUnit.module( 'Textures', () => {

	QUnit.module( 'Texture', () => {

		// INHERITANCE
		QUnit.test( 'Extending', ( assert ) => {

			const object = new Texture();
			assert.strictEqual(
				object instanceof EventDispatcher, true,
				'Texture extends from EventDispatcher'
			);

		} );

		// INSTANCING
		QUnit.test( 'Instancing', ( assert ) => {

			// no params
			const object = new Texture();
			assert.ok( object, 'Can instantiate a Texture.' );

		} );

		// PUBLIC
		QUnit.test( 'isTexture', ( assert ) => {

			const object = new Texture();
			assert.ok(
				object.isTexture,
				'Texture.isTexture should be true'
			);

		} );

		QUnit.test( 'copy', ( assert ) => {

			const source = new Texture();
			const target = new Texture();

			target.copy( source );

			assert.strictEqual( target.source, source.source, 'copy() shares the TextureSource instance.' );
			assert.strictEqual( source.source.version, 0, 'copy() does not increment the shared source version.' );
			assert.strictEqual( target.version, 1, 'copy() increments the target texture version.' );

			source.needsUpdate = true;
			target.copy( source );

			assert.strictEqual( source.source.version, 1, 'copy() preserves the shared source version after needsUpdate.' );
			assert.strictEqual( target.version, 2, 'copy() increments an already-versioned target texture.' );

		} );

		QUnit.test( 'clone', ( assert ) => {

			const texture = new Texture();

			const clone1 = texture.clone();
			assert.strictEqual( clone1.source, texture.source, 'clone() shares the TextureSource instance.' );
			assert.strictEqual( texture.source.version, 0, 'clone() does not increment the shared source version.' );
			assert.strictEqual( clone1.version, 1, 'clone() increments the cloned texture version.' );

			const clone2 = texture.clone();
			assert.strictEqual( clone2.source, texture.source, 'repeated clone() shares the TextureSource instance.' );
			assert.strictEqual( texture.source.version, 0, 'repeated clone() does not increment the shared source version.' );
			assert.strictEqual( clone2.version, 1, 'repeated clone() sets version to 1 on the new clone.' );

			texture.needsUpdate = true;
			const clone3 = texture.clone();
			assert.strictEqual( texture.source.version, 1, 'clone() preserves the shared source version after needsUpdate.' );
			assert.strictEqual( clone3.version, 1, 'clone() increments the cloned texture version after needsUpdate.' );

		} );

		QUnit.test( 'dispose', ( assert ) => {

			assert.expect( 0 );

			const object = new Texture();
			object.dispose();

		} );

	} );

} );
